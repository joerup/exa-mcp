import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

/**
 * Run the server using STDIO transport (for local development)
 * @param server MCP server instance
 */
export async function runStdioTransport(server: Server): Promise<void> {
    const transport = new StdioServerTransport();
    
    await server.connect(transport);
    
    // Keep the process alive
    process.stdin.resume();
}