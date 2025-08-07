import express from 'express';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { createStandaloneServer } from '../server.js';

/**
 * Start HTTP transport server for cloud deployment
 * @param config Server configuration
 */
export function startHttpTransport(config: {
    apiKey: string;
    port: number;
    enabledTools?: string[];
    debug?: boolean;
}): void {
    const app = express();
    const { apiKey, port, enabledTools, debug } = config;
    
    // Health check endpoint
    app.get('/health', (_req, res) => {
        res.json({ status: 'ok', service: 'exa-search-server' });
    });
    
    // SSE endpoint for MCP communication
    app.get('/mcp', async (req, res) => {
        const transport = new SSEServerTransport('/mcp', res);
        const server = createStandaloneServer(apiKey, enabledTools, debug);
        
        await server.connect(transport);
        
        // Handle client disconnect
        req.on('close', () => {
            server.close().catch(console.error);
        });
    });
    
    // Message endpoint for SSE transport
    app.post('/mcp', express.json(), async (_req, res) => {
        // This endpoint is handled by SSEServerTransport
        res.status(404).json({ error: 'Direct message posting not supported' });
    });
    
    app.listen(port, () => {
        console.log(`Exa MCP Server listening on http://localhost:${port}`);
        console.log('Put this in your client config:');
        console.log(JSON.stringify({
            mcpServers: {
                exa: {
                    url: `http://localhost:${port}/mcp`
                }
            }
        }, null, 2));
    });
}