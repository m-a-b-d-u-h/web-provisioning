import time
import re
import csv
import io
from ..utils import Huawei
from sqlalchemy.orm import Session
from .. import models

def mass_provision(device_id: int, csv_content: str, slot: int, pon: int, db: Session):
    # Get device details
    device = db.query(models.Device).filter(models.Device.id == device_id).first()
    if not device:
        return {"status": "failed", "message": "Device not found"}

    # Start Telnet Session
    tn = Huawei.TelnetSession(device)
    if not tn:
        return {"status": "failed", "message": "Could not connect to OLT"}

    results = []
    try:
        # Default variables from the provisioning script
        name_srvprofile = 'ONT_BRIDGE'
        name_lineprofile = 'ONT_BRIDGE'
        vlan = '1001'
        number_lanports = 4
        gemport = '0'
        traffic_table = '6'
        frame = '0'

        # Read CSV
        f = io.StringIO(csv_content)
        reader = csv.reader(f, delimiter=';')
        
        for row in reader:
            if len(row) < 3: continue
            cod = row[0].strip()
            nome = row[1].strip()
            serial = row[2].strip().upper()
            description = f"C{cod}-{nome.replace(' ', '_').upper()}"

            try:
                # Add ONT
                interface_cmd = f"interface gpon {frame}/{slot}\n"
                add_cmd = f"ont add {pon} sn-auth \"{serial}\" omci ont-lineprofile-name {name_lineprofile} ont-srvprofile-name {name_srvprofile} desc \"{description}\"\n\n"
                
                tn.write(interface_cmd.encode('ascii'))
                tn.write(add_cmd.encode('ascii'))
                time.sleep(1)
                
                output = tn.read_until(b">>", timeout=5).decode('ascii')
                
                # Find ONU ID
                match = re.search(r"ONTID\s*:(\d+)", output)
                if not match:
                    # Try searching if not in output
                    tn.write(f"display ont info by-sn {serial}\n".encode('ascii'))
                    search_output = tn.read_until(b">>", timeout=5).decode('ascii')
                    match = re.search(r"ONT-ID\s+:\s+(\d+)", search_output)
                
                if match:
                    onu_id = match.group(1)
                    # Apply VLAN to ports
                    for port in range(1, number_lanports + 1):
                        tn.write(f"ont port native-vlan {pon} {onu_id} eth {port} vlan {vlan} priority 0\n".encode('ascii'))
                        time.sleep(0.5)
                    
                    # Create Service Port
                    tn.write(b"quit\n")
                    service_port_cmd = f"service-port vlan {vlan} gpon {frame}/{slot}/{pon} ont {onu_id} gemport {gemport} multi-service user-vlan {vlan} tag-transform translate inbound traffic-table index {traffic_table} outbound traffic-table index {traffic_table}\n"
                    tn.write(service_port_cmd.encode('ascii'))
                    
                    results.append({"serial": serial, "status": "success", "onu_id": onu_id})
                else:
                    results.append({"serial": serial, "status": "failed", "message": "Could not get ONU ID"})
                
            except Exception as e:
                results.append({"serial": serial, "status": "failed", "message": str(e)})

    finally:
        tn.write(b"quit\nquit\ny\n")
        tn.close()

    return {"status": "completed", "results": results}
