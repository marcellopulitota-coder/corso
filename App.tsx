
import React, { useState, useEffect, useRef } from 'react';
import { Plus, LogOut, Download, Mail, Search, FileSpreadsheet, Upload, Database } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Corsista } from './types';
import ParticipantForm from './components/ParticipantForm';
import ParticipantTable from './components/ParticipantTable';
import MailingListModal from './components/MailingListModal';
import ExportSettingsModal from './components/ExportSettingsModal';

const STORAGE_KEY = 'CORSISTI';

const App: React.FC = () => {
  const [corsisti, setCorsisti] = useState<Corsista[]>([]);
  const [filteredCorsisti, setFilteredCorsisti] = useState<Corsista[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCorsista, setEditingCorsista] = useState<Corsista | null>(null);
  const [isMailingListOpen, setIsMailingListOpen] = useState(false);
  const [isExportSettingsOpen, setIsExportSettingsOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load data from 'CORSISTI' database on mount
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setCorsisti(parsed);
      } catch (e) {
        console.error("Errore nel caricamento del database CORSISTI", e);
      }
    }
  }, []);

  // Update filtered list when search or data changes
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = corsisti.filter(c => 
      c.cognomeNome.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      c.nroCorso.toLowerCase().includes(term)
    );
    setFilteredCorsisti(filtered);
  }, [searchTerm, corsisti]);

  const saveToStorage = (data: Corsista[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const handleAddOrEdit = (data: Omit<Corsista, 'id'>) => {
    let updated: Corsista[];
    if (editingCorsista) {
      updated = corsisti.map(c => c.id === editingCorsista.id ? { ...data, id: c.id } : c);
    } else {
      const newEntry: Corsista = { ...data, id: Date.now().toString() };
      updated = [...corsisti, newEntry];
    }
    setCorsisti(updated);
    saveToStorage(updated);
    setIsFormOpen(false);
    setEditingCorsista(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Sei sicuro di voler cancellare i dati di questo record? I campi verranno sovrascritti con asterischi.")) {
      const updated = corsisti.map(c => {
        if (c.id === id) {
          return {
            id: c.id,
            cognomeNome: '*',
            dataNascita: '00/00/0000',
            email: '*',
            cellulare: '*',
            luogoProvenienza: '*',
            titolo: '*',
            password: '*',
            userName: '*',
            nroCorso: '*',
            note: '*'
          };
        }
        return c;
      });
      setCorsisti(updated);
      saveToStorage(updated);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const importedData = JSON.parse(content);
        if (Array.isArray(importedData)) {
          setCorsisti(importedData);
          saveToStorage(importedData);
          alert(`Database 'CORSISTI' importato con successo: ${importedData.length} record caricati.`);
        }
      } catch (err) {
        alert("Errore durante l'importazione: il file non è un database CORSISTI valido.");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleExit = () => {
    // 1. Save state to local persistence
    saveToStorage(corsisti);

    // 2. Export the "file-dati" CORSISTI.json
    const dataStr = JSON.stringify(corsisti, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', 'CORSISTI.json');
    linkElement.click();

    alert("Sessione terminata. I dati sono stati salvati nel database locale e scaricati nel file 'CORSISTI.json'.");
    // Reload to clear sensitive state and simulate "closing" the app instance
    window.location.reload();
  };

  const exportToExcel = (selectedFields: (keyof Corsista)[]) => {
    const dataToExport = filteredCorsisti.map(c => {
      const obj: any = {};
      selectedFields.forEach(field => {
        obj[field] = c[field];
      });
      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Corsisti");
    XLSX.writeFile(workbook, "CORSISTI_EXPORT.xlsx");
    setIsExportSettingsOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Database className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">Database CORSISTI</h1>
              <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Gestione Formazione UAS</div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={() => setIsMailingListOpen(true)}
              className="p-2 md:px-3 md:py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-2"
              title="Mailing List"
            >
              <Mail className="w-4 h-4" />
              <span className="hidden md:inline">Mailing List</span>
            </button>
            <button 
              onClick={() => setIsExportSettingsOpen(true)}
              className="p-2 md:px-3 md:py-2 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors flex items-center gap-2"
              title="Esporta Excel"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Esporta Excel</span>
            </button>
            <button 
              onClick={handleExit}
              className="px-4 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-all flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>USCITA</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Info Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
             <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-500 font-medium">Database:</span>
                <span className="text-blue-600 font-bold">CORSISTI</span>
             </div>
             <div className="h-4 w-px bg-slate-200"></div>
             <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-500 font-medium">Record:</span>
                <span className="text-blue-600 font-bold">{corsisti.length}</span>
             </div>
          </div>

          <div className="flex items-center gap-2">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileImport} 
              accept=".json" 
              className="hidden" 
            />
            <button 
              onClick={handleImportClick}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all"
            >
              <Upload className="w-4 h-4" />
              Importa Database
            </button>
            <button 
              onClick={() => { setEditingCorsista(null); setIsFormOpen(true); }}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95"
            >
              <Plus className="w-5 h-5" />
              Nuovo Corsista
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Cerca per nome, email o corso..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm outline-none text-slate-700"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Elenco in visualizzazione */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50/50 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Elenco Corsisti caricati dal database</h3>
          </div>
          <ParticipantTable 
            data={filteredCorsisti} 
            onEdit={(c) => { setEditingCorsista(c); setIsFormOpen(true); }}
            onDelete={handleDelete}
          />
          {filteredCorsisti.length === 0 && (
            <div className="p-12 text-center">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Database className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">Database vuoto o nessun risultato trovato.</p>
              <p className="text-slate-400 text-sm">Aggiungi un nuovo record o importa un file CORSISTI.json.</p>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {isFormOpen && (
        <ParticipantForm 
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleAddOrEdit}
          initialData={editingCorsista}
        />
      )}

      {isMailingListOpen && (
        <MailingListModal 
          emails={filteredCorsisti.map(c => c.email)}
          onClose={() => setIsMailingListOpen(false)}
        />
      )}

      {isExportSettingsOpen && (
        <ExportSettingsModal 
          onClose={() => setIsExportSettingsOpen(false)}
          onConfirm={exportToExcel}
        />
      )}
    </div>
  );
};

export default App;
