import { Telnet } from 'telnet-client';

export interface ProvisioningOptions {
  host: string;
  user: string;
  pass: string;
  slot: string;
  pon: string;
  frame?: string;
  name_srvprofile?: string;
  name_lineprofile?: string;
  vlan?: string;
  number_lanports?: number;
  gemport?: string;
  traffic_table?: string;
}

export interface CsvRow {
  cod: string;
  nome: string;
  serial: string;
}

export async function* runProvisioning(options: ProvisioningOptions, data: CsvRow[]) {
  const connection = new Telnet();
  const {
    host,
    user,
    pass,
    slot,
    pon,
    frame = '0',
    name_srvprofile = 'ONT_BRIDGE',
    name_lineprofile = 'ONT_BRIDGE',
    vlan = '1001',
    number_lanports = 4,
    gemport = '0',
    traffic_table = '6',
  } = options;

  const params = {
    host,
    port: 23,
    shellPrompt: '>>', // Common Huawei OLT prompt
    timeout: 10000,
    loginPrompt: '>>User name:',
    passwordPrompt: '>>User password:',
  };

  try {
    yield `Connecting to OLT ${host}...`;
    await connection.connect(params);
    
    yield `Logging in as ${user}...`;
    await connection.send(user);
    await connection.send(pass);

    yield `Entering enable and config mode...`;
    await connection.send('enable');
    await connection.send('config');

    // Get Profile IDs (simulating the Python logic)
    // In a real scenario, we'd parse the output of 'display ont-lineprofile'
    // For this rewrite, we'll use the profile names directly as Huawei allows names in commands
    
    for (const row of data) {
      const { cod, nome, serial } = row;
      const description = `C${cod}-${nome.replace(/ /g, '_').toUpperCase()}`;
      const sn = serial.toUpperCase();

      yield `--- Processing ONT: ${description} (SN: ${sn}) ---`;

      try {
        yield `Adding ONT to slot ${slot}, pon ${pon}...`;
        const addCmd = `ont add ${pon} sn-auth "${sn}" omci ont-lineprofile-name "${name_lineprofile}" ont-srvprofile-name "${name_srvprofile}" desc "${description}"`;
        const addResult = await connection.send(addCmd);

        // Find assigned ID
        let onuId = '';
        const idMatch = addResult.match(/ONTID\s*:(\d+)/);
        if (idMatch) {
          onuId = idMatch[1];
        } else {
          // If not in add output, search for it
          const searchResult = await connection.send(`display ont info by-sn ${sn}`);
          const searchMatch = searchResult.match(/ONT-ID\s+:\s+(\d+)/);
          if (searchMatch) onuId = searchMatch[1];
        }

        if (!onuId) {
          yield `❌ Failed to find ONT ID for ${sn}`;
          continue;
        }

        yield `✅ ONT ID assigned: ${onuId}`;

        yield `Applying alarm profiles...`;
        await connection.send(`ont alarm-profile ${pon} ${onuId} profile-id 1`);
        await connection.send(`ont optical-alarm-profile ${pon} ${onuId} profile-id 1`);

        yield `Applying VLAN ${vlan} to ${number_lanports} LAN ports...`;
        for (let port = 1; port <= number_lanports; port++) {
          await connection.send(`ont port native-vlan ${pon} ${onuId} eth ${port} vlan ${vlan} priority 0`);
        }

        yield `Creating service port...`;
        await connection.send('quit'); // Exit interface mode if inside
        const spCmd = `service-port vlan ${vlan} gpon ${frame}/${slot}/${pon} ont ${onuId} gemport ${gemport} multi-service user-vlan ${vlan} tag-transform translate inbound traffic-table index ${traffic_table} outbound traffic-table index ${traffic_table}`;
        await connection.send(spCmd);

        yield `✨ Success for ${sn}`;
      } catch (err: any) {
        yield `❌ Error processing ${sn}: ${err.message}`;
      }
    }

    yield `Closing connection...`;
    await connection.send('quit');
    await connection.send('quit');
    await connection.send('y'); // Exit confirmation if any
    
  } catch (err: any) {
    yield `🛑 Fatal Error: ${err.message}`;
  } finally {
    await connection.end();
  }
}
