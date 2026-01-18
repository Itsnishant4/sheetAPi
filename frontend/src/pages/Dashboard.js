import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';
import { Plus, Database, LogOut, FileText, Trash2, ExternalLink } from 'lucide-react';
import { ModeToggle } from '../components/mode-toggle';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sheets, setSheets] = useState([]);
  const [googleConnected, setGoogleConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [sheetName, setSheetName] = useState('');
  const [columns, setColumns] = useState([{ name: '', type: 'text' }]);
  const [creating, setCreating] = useState(false);

  const fetchUser = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
    } catch (error) {
      navigate('/');
    }
  }, [navigate]);

  const checkGoogleConnection = useCallback(async () => {
    try {
      // Check for client-side token first
      const token = localStorage.getItem('google_access_token');
      if (token) {
        setGoogleConnected(true);
        return;
      }
      
      const response = await axios.get(`${API}/google/status`, { withCredentials: true });
      setGoogleConnected(response.data.connected);
    } catch (error) {
      console.error('Failed to check Google connection', error);
    }
  }, []);

  const fetchSheets = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/sheets`, { withCredentials: true });
      setSheets(response.data);
    } catch (error) {
      toast.error('Failed to load sheets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
    checkGoogleConnection();
    fetchSheets();
  }, [fetchUser, checkGoogleConnection, fetchSheets]);

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
      navigate('/');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const handleConnectGoogle = () => {
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    const redirectUri = encodeURIComponent(process.env.REACT_APP_GOOGLE_REDIRECT_URI);
    const scope = 'https://www.googleapis.com/auth/spreadsheets%20https://www.googleapis.com/auth/drive.file';
    
    // Generate random state for CSRF protection
    const state = Math.random().toString(36).substring(7);
    localStorage.setItem('oauth_state', state);

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=token&scope=${scope}&include_granted_scopes=true&state=${state}&prompt=consent`;
    window.location.href = authUrl;
  };

  const addColumn = () => {
    setColumns([...columns, { name: '', type: 'text' }]);
  };

  const removeColumn = (index) => {
    setColumns(columns.filter((_, i) => i !== index));
  };

  const updateColumn = (index, field, value) => {
    const newColumns = [...columns];
    newColumns[index][field] = value;
    setColumns(newColumns);
  };

  const handleCreateSheet = async () => {
    const sanitizedName = sheetName.toLowerCase().replace(/\s+/g, '');
    if (!sanitizedName) {
      toast.error('Sheet name is required');
      return;
    }

    if (sheetName !== sanitizedName) {
      toast.error('Sheet name must be lowercase with no spaces');
      return;
    }

    const validColumns = columns.filter(col => col.name.trim());
    if (validColumns.length === 0) {
      toast.error('At least one column is required');
      return;
    }

    setCreating(true);
    try {
      const response = await axios.post(
        `${API}/sheets`,
        {
          sheet_name: sheetName,
          columns: validColumns
        },
        { withCredentials: true }
      );
      
      toast.success('Sheet created successfully!');
      setIsCreateDialogOpen(false);
      setSheetName('');
      setColumns([{ name: '', type: 'text' }]);
      fetchSheets();
    } catch (error) {
      const errorMessage = error.response?.data?.detail || 'Failed to create sheet';
      toast.error(errorMessage);
      
      if (errorMessage === 'Google account not connected') {
        // Token mismatch or expiration. Clear local state to force re-auth.
        localStorage.removeItem('google_access_token');
        setGoogleConnected(false);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteSheet = async (sheetId) => {
    if (!window.confirm('Are you sure you want to delete this sheet?')) return;

    try {
      await axios.delete(`${API}/sheets/${sheetId}`, { withCredentials: true });
      toast.success('Sheet deleted');
      fetchSheets();
    } catch (error) {
      toast.error('Failed to delete sheet');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-lg font-medium text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <nav className="border-b bg-background/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Database className="h-8 w-8 text-orange-500" />
            <h1 className="text-2xl font-bold tracking-tight">SheetBridge</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              data-testid="api-docs-nav-button"
              variant="ghost" 
              onClick={() => navigate('/api-docs')}
              className="hover:bg-accent h-10 px-4 rounded-md font-medium"
            >
              <FileText className="h-4 w-4 mr-2" />
              API Docs
            </Button>
            <div className="flex items-center gap-3">
              {user?.picture && <img src={user.picture} alt={user.name} className="h-8 w-8 rounded-full" />}
              <span className="text-sm font-medium">{user?.name}</span>
            </div>
            <Button 
              data-testid="logout-button"
              variant="outline" 
              onClick={handleLogout}
              className="border-input hover:bg-accent h-10 px-4 rounded-md font-medium"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
            <ModeToggle />
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {!googleConnected && (
          <Card className="bg-orange-50 border-orange-200 p-6 mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-orange-900 mb-1">Connect Your Google Account</h3>
                <p className="text-sm text-orange-700">To create sheets, you need to connect your Google account first.</p>
              </div>
              <Button 
                data-testid="connect-google-button"
                onClick={handleConnectGoogle}
                className="bg-orange-500 hover:bg-orange-600 text-white h-10 px-6 rounded-md font-medium"
              >
                Connect Google
              </Button>
            </div>
          </Card>
        )}

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2">Your Sheets</h2>
            <p className="text-muted-foreground">Manage your Google Sheets and API keys</p>
          </div>
          {googleConnected && (
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  data-testid="create-sheet-button"
                  className="bg-orange-500 hover:bg-orange-600 text-white h-10 px-6 rounded-md font-medium shadow-sm hover:shadow-md transition-all"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Sheet
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">Create New Sheet</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  <div>
                    <Label htmlFor="sheetName" className="text-sm font-medium mb-2 block">Sheet Name</Label>
                    <Input
                      data-testid="sheet-name-input"
                      id="sheetName"
                      value={sheetName}
                      onChange={(e) => setSheetName(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                      placeholder="my-awesome-sheet"
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <Label className="text-sm font-medium">Columns (ID column is auto-added)</Label>
                      <Button 
                        data-testid="add-column-button"
                        size="sm" 
                        variant="outline" 
                        onClick={addColumn}
                        className="h-8 px-3 text-sm"
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add Column
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {columns.map((col, index) => (
                        <div key={index} className="flex gap-3 items-start">
                          <div className="flex-1">
                            <Input
                              data-testid={`column-name-input-${index}`}
                              value={col.name}
                              onChange={(e) => updateColumn(index, 'name', e.target.value)}
                              placeholder="Column name"
                            />
                          </div>
                          <select
                            data-testid={`column-type-select-${index}`}
                            value={col.type}
                            onChange={(e) => updateColumn(index, 'type', e.target.value)}
                            className="h-10 px-3 py-2 border border-input rounded-md bg-background text-sm"
                          >
                            <option value="text">Text</option>
                            <option value="number">Number</option>
                            <option value="date">Date</option>
                          </select>
                          {columns.length > 1 && (
                            <Button
                              data-testid={`remove-column-button-${index}`}
                              size="sm"
                              variant="ghost"
                              onClick={() => removeColumn(index)}
                              className="h-10 w-10 p-0 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      data-testid="cancel-create-button"
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      data-testid="submit-create-button"
                      onClick={handleCreateSheet}
                      disabled={creating}
                      className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      {creating ? 'Creating...' : 'Create Sheet'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {sheets.length === 0 ? (
          <Card className="p-12 text-center">
            <Database className="h-16 w-16 text-muted mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No sheets yet</h3>
            <p className="text-muted-foreground mb-6">Create your first sheet to get started with the API</p>
            {googleConnected && (
              <Button 
                data-testid="empty-state-create-button"
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Sheet
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sheets.map((sheet) => (
              <Card key={sheet.sheet_id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1">{sheet.sheet_name}</h3>
                    <p className="text-sm text-slate-500">{sheet.schema.length} columns</p>
                  </div>
                  <Button
                    data-testid={`delete-sheet-${sheet.sheet_id}`}
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteSheet(sheet.sheet_id)}
                    className="text-red-600 hover:bg-red-50 h-8 w-8 p-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <div className="bg-muted rounded-md p-3">
                    <div className="mb-2">
                      <p className="text-xs text-muted-foreground mb-1">Sheet ID</p>
                      <code className="text-xs font-mono break-all font-medium">{sheet.sheet_id}</code>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">API Key</p>
                      <code className="text-xs font-mono break-all font-medium">{sheet.api_key}</code>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      data-testid={`view-sheet-${sheet.sheet_id}`}
                      size="sm"
                      onClick={() => navigate(`/sheets/${sheet.sheet_id}`)}
                      className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      View Details
                    </Button>
                    <Button
                      data-testid={`open-google-${sheet.sheet_id}`}
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(`https://docs.google.com/spreadsheets/d/${sheet.google_sheet_id}`, '_blank')}
                      className="h-9 w-9 p-0"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;