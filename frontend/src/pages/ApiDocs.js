import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { ArrowLeft, Copy, Check } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { toast } from 'sonner';
import { ModeToggle } from '../components/mode-toggle';

function ApiDocs() {
  const navigate = useNavigate();
  const [copiedCode, setCopiedCode] = useState(null);

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    toast.success('Code copied!');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const baseUrl = process.env.REACT_APP_BACKEND_URL;

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <nav className="border-b bg-background/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Button 
            data-testid="back-from-docs"
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="hover:bg-accent h-10 px-4 rounded-md font-medium"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <ModeToggle />
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-4">API Documentation</h1>
          <p className="text-lg text-muted-foreground">Complete reference for the SheetBridge API</p>
        </div>

        <div className="space-y-8">
          <Card className="p-8">
            <h2 className="text-2xl font-semibold mb-4">Authentication</h2>
            <p className="text-muted-foreground mb-4">
              All API requests require an API key in the <code className="bg-muted px-2 py-1 rounded text-sm font-mono">X-API-Key</code> header.
            </p>
            <div className="bg-slate-900 rounded-lg p-4 relative group">
              <button
                onClick={() => copyCode('X-API-Key: your_api_key_here', 'auth')}
                className="absolute top-3 right-3 p-2 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors"
              >
                {copiedCode === 'auth' ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4 text-slate-300" />}
              </button>
              <code className="text-sm text-slate-100 font-mono">X-API-Key: your_api_key_here</code>
            </div>
          </Card>

          <Card className="p-8">
            <h2 className="text-2xl font-semibold mb-4">Base URL</h2>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <code className="text-sm font-mono text-orange-900">{baseUrl}/api/v1/sheets/&#123;sheet_id&#125;</code>
            </div>
          </Card>

          <Card className="p-8">
            <h2 className="text-2xl font-semibold mb-6">Endpoints</h2>

            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-md font-mono text-sm font-semibold">GET</span>
                  <h3 className="text-xl font-semibold">Fetch Data</h3>
                </div>
                <p className="text-muted-foreground mb-4">Retrieve all data from your sheet with optional pagination.</p>
                
                <div className="mb-4">
                  <h4 className="font-medium mb-2">Query Parameters</h4>
                  <ul className="space-y-2 text-sm">
                    <li><code className="bg-slate-100 px-2 py-1 rounded font-mono">limit</code> - Number of rows to return (default: 100)</li>
                    <li><code className="bg-slate-100 px-2 py-1 rounded font-mono">offset</code> - Number of rows to skip (default: 0)</li>
                  </ul>
                </div>

                <div className="relative">
                  <button
                    data-testid="copy-get-example"
                    onClick={() => copyCode(`curl -X GET "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID?limit=50&offset=0" \\
  -H "X-API-Key: YOUR_API_KEY"`, 'get')}
                    className="absolute top-3 right-3 p-2 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors z-10"
                  >
                    {copiedCode === 'get' ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4 text-slate-300" />}
                  </button>
                  <SyntaxHighlighter language="bash" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`curl -X GET "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID?limit=50&offset=0" \\
  -H "X-API-Key: YOUR_API_KEY"`}
                  </SyntaxHighlighter>
                </div>

                <div className="mt-4">
                  <h4 className="font-medium mb-2">Response</h4>
                  <div className="relative">
                    <SyntaxHighlighter language="json" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`{
  "success": true,
  "data": [
    {
      "id": "abc123",
      "name": "John Doe",
      "email": "john@example.com"
    }
  ],
  "total": 1
}`}
                    </SyntaxHighlighter>
                  </div>
                </div>
              </div>

              <hr className="border-border" />

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-md font-mono text-sm font-semibold">POST</span>
                  <h3 className="text-xl font-semibold">Add Data</h3>
                </div>
                <p className="text-slate-600 mb-4">Insert a new row into your sheet. The ID is auto-generated.</p>
                
                <div className="relative">
                  <button
                    data-testid="copy-post-example"
                    onClick={() => copyCode(`curl -X POST "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "John Doe",
    "email": "john@example.com"
  }'`, 'post')}
                    className="absolute top-3 right-3 p-2 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors z-10"
                  >
                    {copiedCode === 'post' ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4 text-slate-300" />}
                  </button>
                  <SyntaxHighlighter language="bash" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`curl -X POST "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "John Doe",
    "email": "john@example.com"
  }'`}
                  </SyntaxHighlighter>
                </div>

                <div className="mt-4">
                  <h4 className="font-medium mb-2">Response</h4>
                  <SyntaxHighlighter language="json" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`{
  "success": true,
  "id": "abc123",
  "message": "Data added successfully"
}`}
                  </SyntaxHighlighter>
                </div>
              </div>

              <hr className="border-border" />

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-md font-mono text-sm font-semibold">PUT</span>
                  <h3 className="text-xl font-semibold">Update Data</h3>
                </div>
                <p className="text-slate-600 mb-4">Update an existing row by ID.</p>
                
                <div className="relative">
                  <button
                    data-testid="copy-put-example"
                    onClick={() => copyCode(`curl -X PUT "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "id": "abc123",
    "data": {
      "email": "newemail@example.com"
    }
  }'`, 'put')}
                    className="absolute top-3 right-3 p-2 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors z-10"
                  >
                    {copiedCode === 'put' ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4 text-slate-300" />}
                  </button>
                  <SyntaxHighlighter language="bash" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`curl -X PUT "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "id": "abc123",
    "data": {
      "email": "newemail@example.com"
    }
  }'`}
                  </SyntaxHighlighter>
                </div>

                <div className="mt-4">
                  <h4 className="font-medium mb-2">Response</h4>
                  <SyntaxHighlighter language="json" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`{
  "success": true,
  "message": "Data updated successfully"
}`}
                  </SyntaxHighlighter>
                </div>
              </div>

              <hr className="border-slate-200" />

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-red-100 text-red-700 px-3 py-1 rounded-md font-mono text-sm font-semibold">DELETE</span>
                  <h3 className="text-xl font-semibold">Delete Data</h3>
                </div>
                <p className="text-slate-600 mb-4">Delete a row by ID.</p>
                
                <div className="relative">
                  <button
                    data-testid="copy-delete-example"
                    onClick={() => copyCode(`curl -X DELETE "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "id": "abc123"
  }'`, 'delete')}
                    className="absolute top-3 right-3 p-2 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors z-10"
                  >
                    {copiedCode === 'delete' ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4 text-slate-300" />}
                  </button>
                  <SyntaxHighlighter language="bash" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`curl -X DELETE "${baseUrl}/api/v1/sheets/YOUR_SHEET_ID" \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "id": "abc123"
  }'`}
                  </SyntaxHighlighter>
                </div>

                <div className="mt-4">
                  <h4 className="font-medium mb-2">Response</h4>
                  <SyntaxHighlighter language="json" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`{
  "success": true,
  "message": "Data deleted successfully"
}`}
                  </SyntaxHighlighter>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 bg-primary text-primary-foreground">
            <h2 className="text-2xl font-semibold mb-4">Error Responses</h2>
            <p className="text-primary-foreground/80 mb-4">All errors return a JSON object with the following structure:</p>
            <SyntaxHighlighter language="json" style={vscDarkPlus} customStyle={{ borderRadius: '0.5rem', padding: '1.5rem' }}>
{`{
  "detail": "Error message describing what went wrong"
}`}
            </SyntaxHighlighter>
            <div className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              <p><strong className="text-white">401 Unauthorized:</strong> Invalid or missing API key</p>
              <p><strong className="text-white">403 Forbidden:</strong> API key doesn't match sheet</p>
              <p><strong className="text-white">404 Not Found:</strong> Sheet or row not found</p>
              <p><strong className="text-white">500 Internal Server Error:</strong> Server-side error</p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default ApiDocs;