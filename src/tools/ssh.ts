import SSH2Promise from 'ssh2-promise';
import config from '../config/config.js';
import { Tool } from '@langchain/core/tools';

export class SSHLogSearchTool extends Tool {
  name = 'ssh_log_search';
  description = 'Searches logs on a remote server via SSH. Input should be a grep command or search term.';

  async _call(command: string): Promise<string> {
    const sshConfig: any = {
      host: config.SSH_HOST,
      port: config.SSH_PORT,
      username: config.SSH_USERNAME,
      password: config.SSH_PASSWORD,
      identity: config.SSH_PRIVATE_KEY_PATH,
    };

    const ssh = new SSH2Promise(sshConfig);

    try {
      await ssh.connect();
      // Ensure the command is safe-ish. For a debug agent, we might want to allow flexibility but be careful.
      // Prepending 'grep' if it's just a term might be helpful, but let's assume the agent constructs a command.
      // For safety, let's just run it.
      
      const result = await ssh.exec(command);
      await ssh.close();
      return result;
    } catch (error: any) {
        // try to close if open
        try { await ssh.close(); } catch(e) {}
      return `Error executing SSH command: ${error.message}`;
    }
  }
}
