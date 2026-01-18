import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { ArrowLeft, Edit, Plus, Trash2, Save, ExternalLink, RefreshCw } from 'lucide-react';
import { ModeToggle } from '../components/mode-toggle';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function SheetDetail() {
  const { sheetId } = useParams();
  const navigate = useNavigate();
  const [sheet, setSheet] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditingSchema, setIsEditingSchema] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [editedColumns, setEditedColumns] = useState([]);
  const [isAddDataOpen, setIsAddDataOpen] = useState(false);
  const [newRowData, setNewRowData] = useState({});
  const [editingRow, setEditingRow] = useState(null);

  const fetchSheet = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/sheets/${sheetId}`, { withCredentials: true });
      setSheet(response.data);
      setEditedName(response.data.sheet_name);
      setEditedColumns(response.data.schema.filter(col => col.name !== 'id'));
    } catch (error) {
      toast.error('Failed to load sheet');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [sheetId, navigate]);

  const fetchData = useCallback(async () => {
    if (!sheet) return;
    try {
      const response = await axios.get(
        `${API}/v1/sheets/${sheetId}?limit=100`,
        { headers: { 'X-API-Key': sheet.api_key } }
      );
      setData(response.data.data || []);
    } catch (error) {
      console.error('Failed to load data', error);
    }
  }, [sheet, sheetId]);

  useEffect(() => {
    fetchSheet();
  }, [fetchSheet]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateSchema = async () => {
    const sanitizedName = editedName.toLowerCase().replace(/\s+/g, '');
    if (!sanitizedName) {
      toast.error('Sheet name is required');
      return;
    }

    if (editedName !== sanitizedName) {
      toast.error('Sheet name must be lowercase with no spaces');
      return;
    }

    try {
      await axios.put(
        `${API}/sheets/${sheetId}`,
        {
          sheet_name: editedName,
          columns: editedColumns
        },
        { withCredentials: true }
      );
      toast.success('Schema updated successfully');
      setIsEditingSchema(false);
      fetchSheet();
    } catch (error) {
      toast.error('Failed to update schema');
    }
  };

  const addColumn = () => {
    setEditedColumns([...editedColumns, { name: '', type: 'text' }]);
  };

  const removeColumn = (index) => {
    setEditedColumns(editedColumns.filter((_, i) => i !== index));
  };

  const updateColumn = (index, field, value) => {
    const newColumns = [...editedColumns];
    newColumns[index][field] = value;
    setEditedColumns(newColumns);
  };

  const handleAddData = async () => {
    try {
      await axios.post(
        `${API}/v1/sheets/${sheetId}`,
        newRowData,
        { headers: { 'X-API-Key': sheet.api_key } }
      );
      toast.success('Data added successfully');
      setIsAddDataOpen(false);
      setNewRowData({});
      fetchData();
    } catch (error) {
      toast.error('Failed to add data');
    }
  };

  const handleUpdateRow = async (id, updatedData) => {
    try {
      await axios.put(
        `${API}/v1/sheets/${sheetId}`,
        { id, data: updatedData },
        { headers: { 'X-API-Key': sheet.api_key } }
      );
      toast.success('Row updated');
      setEditingRow(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to update row');
    }
  };

  const handleDeleteRow = async (id) => {
    if (!window.confirm('Delete this row?')) return;
    try {
      await axios.delete(
        `${API}/v1/sheets/${sheetId}`,
        {
          headers: { 'X-API-Key': sheet.api_key },
          data: { id }
        }
      );
      toast.success('Row deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete row');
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
          <Button 
            data-testid="back-to-dashboard"
            variant="ghost" 
            onClick={() => navigate('/dashboard')}
            className="hover:bg-accent h-10 px-4 rounded-md font-medium"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <ModeToggle />
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight mb-2">{sheet.sheet_name}</h1>
              <p className="text-muted-foreground">{sheet.schema.length} columns • {data.length} rows</p>
            </div>
            <div className="flex gap-2">
              <Button
                data-testid="open-google-sheet"
                variant="outline"
                onClick={() => window.open(`https://docs.google.com/spreadsheets/d/${sheet.google_sheet_id}`, '_blank')}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in Google
              </Button>
              <Button
                data-testid="edit-schema-button"
                onClick={() => setIsEditingSchema(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit Schema
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Sheet ID</p>
                  <code className="text-sm font-mono text-slate-700">{sheet.sheet_id}</code>
                </div>
                <Button
                  data-testid="copy-sheet-id"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(sheet.sheet_id);
                    toast.success('Sheet ID copied');
                  }}
                >
                  Copy
                </Button>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-500 mb-1">API Key</p>
                  <code className="text-sm font-mono text-slate-700">{sheet.api_key}</code>
                </div>
                <Button
                  data-testid="copy-api-key"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(sheet.api_key);
                    toast.success('API key copied');
                  }}
                >
                  Copy
                </Button>
              </div>
            </Card>
          </div>
        </div>

        <Dialog open={isEditingSchema} onOpenChange={setIsEditingSchema}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Edit Schema</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div>
                <Label htmlFor="editSheetName" className="text-sm font-medium mb-2 block">Sheet Name</Label>
                <Input
                  data-testid="edit-sheet-name"
                  id="editSheetName"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  placeholder="my-awesome-sheet"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <Label className="text-sm font-medium">Columns (ID is fixed)</Label>
                  <Button 
                    data-testid="add-column-schema"
                    size="sm" 
                    variant="outline" 
                    onClick={addColumn}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Add Column
                  </Button>
                </div>
                <div className="space-y-3">
                  {editedColumns.map((col, index) => (
                    <div key={index} className="flex gap-3 items-start">
                      <Input
                        data-testid={`edit-column-name-${index}`}
                        value={col.name}
                        onChange={(e) => updateColumn(index, 'name', e.target.value)}
                        placeholder="Column name"
                        className="flex-1"
                      />
                      <select
                        data-testid={`edit-column-type-${index}`}
                        value={col.type}
                        onChange={(e) => updateColumn(index, 'type', e.target.value)}
                        className="h-10 px-3 py-2 border border-input rounded-md bg-background text-sm"
                      >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="date">Date</option>
                      </select>
                      <Button
                        data-testid={`remove-column-schema-${index}`}
                        size="sm"
                        variant="ghost"
                        onClick={() => removeColumn(index)}
                        className="h-10 w-10 p-0 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  data-testid="cancel-schema-edit"
                  variant="outline"
                  onClick={() => setIsEditingSchema(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  data-testid="save-schema-edit"
                  onClick={handleUpdateSchema}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">Sheet Data</h2>
            <div className="flex gap-2">
              <Button
                data-testid="refresh-data"
                size="sm"
                variant="outline"
                onClick={fetchData}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Dialog open={isAddDataOpen} onOpenChange={setIsAddDataOpen}>
                <DialogTrigger asChild>
                  <Button 
                    data-testid="add-row-button"
                    size="sm"
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Row
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Row</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    {sheet.schema.filter(col => col.name !== 'id').map((col) => (
                      <div key={col.name}>
                        <Label className="mb-2 block text-sm font-medium">{col.name}</Label>
                        <Input
                          data-testid={`new-row-${col.name}`}
                          value={newRowData[col.name] || ''}
                          onChange={(e) => setNewRowData({ ...newRowData, [col.name]: e.target.value })}
                          placeholder={`Enter ${col.name}`}
                        />
                      </div>
                    ))}
                    <div className="flex gap-3 pt-4">
                      <Button
                        data-testid="cancel-add-row"
                        variant="outline"
                        onClick={() => setIsAddDataOpen(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        data-testid="submit-add-row"
                        onClick={handleAddData}
                        className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                      >
                        Add Row
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {data.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No data yet</p>
              <Button 
                data-testid="add-first-row"
                size="sm" 
                onClick={() => setIsAddDataOpen(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Row
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    {sheet.schema.map((col) => (
                      <th key={col.name} className="text-left py-3 px-4 text-sm font-semibold">
                        {col.name}
                      </th>
                    ))}
                    <th className="text-right py-3 px-4 text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b hover:bg-muted/50">
                      {sheet.schema.map((col) => (
                        <td key={col.name} className="py-3 px-4 text-sm">
                          {editingRow === row.id && col.name !== 'id' ? (
                            <Input
                              data-testid={`edit-cell-${row.id}-${col.name}`}
                              value={row[col.name] || ''}
                              onChange={(e) => {
                                const newData = [...data];
                                newData[rowIndex][col.name] = e.target.value;
                                setData(newData);
                              }}
                              className="h-8 text-sm"
                            />
                          ) : (
                            <span className={col.name === 'id' ? 'font-mono text-xs text-muted-foreground' : ''}>
                              {row[col.name] || '-'}
                            </span>
                          )}
                        </td>
                      ))}
                      <td className="py-3 px-4 text-right">
                        <div className="flex gap-1 justify-end">
                          {editingRow === row.id ? (
                            <>
                              <Button
                                data-testid={`save-row-${row.id}`}
                                size="sm"
                                onClick={() => {
                                  const updatedData = { ...row };
                                  delete updatedData.id;
                                  handleUpdateRow(row.id, updatedData);
                                }}
                                className="h-8 px-3 bg-green-600 hover:bg-green-700 text-white"
                              >
                                Save
                              </Button>
                              <Button
                                data-testid={`cancel-edit-${row.id}`}
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingRow(null);
                                  fetchData();
                                }}
                                className="h-8 px-3"
                              >
                                Cancel
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                data-testid={`edit-row-${row.id}`}
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingRow(row.id)}
                                className="h-8 px-3"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                data-testid={`delete-row-${row.id}`}
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteRow(row.id)}
                                className="h-8 px-3 text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

export default SheetDetail;