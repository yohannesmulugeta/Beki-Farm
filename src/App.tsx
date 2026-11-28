import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { NavLink, Route, Routes, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Users, PackageOpen, ClipboardCheck, Truck, Warehouse, Wallet, Settings, Search, Plus, Download, Printer, X, Menu, ChevronLeft, ChevronRight, Eye, Pencil, RotateCcw, Check, CalendarDays, AlertCircle, CheckCircle2, ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import * as D from './domain';
import type { State, Farmer, Distribution, MonitoringVisit, ChickenCollection, FarmerSettlement, InventoryItem } from './domain';
type Values = Record<string, string>;
type Field = {
    key: string;
    label: string;
    type?: string;
    options?: string[] | {
        value: string;
        label: string;
    }[];
    required?: boolean;
    step?: string;
    min?: number;
    hint?: string;
};
type Column<T> = {
    key: string;
    label: string;
    render?: (v: T) => ReactNode;
    value?: (v: T) => string | number;
};
const navigation = [{ path: '/', label: 'Overview', icon: LayoutDashboard }, { path: '/farmers', label: 'Farmer Management', icon: Users }, { path: '/distribution', label: 'Resource Distribution', icon: PackageOpen }, { path: '/monitoring', label: 'Farmer Monitoring', icon: ClipboardCheck }, { path: '/collection', label: 'Chicken Collection', icon: Truck }, { path: '/inventory', label: 'Inventory Management', icon: Warehouse }, { path: '/settlements', label: 'Farmer Settlement', icon: Wallet }];
const pageText: Record<string, [
    string,
    string
]> = { '/': ['Operations overview', 'Visits, collections, stock exceptions, and outstanding settlements.'], '/farmers': ['Farmer management', 'Farmer records, training, agreements, and operational history.'], '/distribution': ['Resource distribution', 'Resource issues, draft confirmations, and stock reversals.'], '/monitoring': ['Farmer monitoring', 'Field visits, follow-up dates, and collection readiness.'], '/collection': ['Chicken collection', 'Chicken receipts, accepted quantities, and rejected birds.'], '/inventory': ['Inventory management', 'Store balances and confirmed stock movements.'], '/settlements': ['Farmer settlement', 'Review illustrative payables and simulated payments.'], '/settings': ['Demo settings', 'Manage this browser’s demonstration environment.'] };
function Badge({ children }: {
    children: ReactNode;
}) { const t = String(children); return <span className={`badge ${/Cancel|Inactive|attention|Overdue|Low/.test(t) ? 'red' : /Draft|Pending|Scheduled|Growing|Partially/.test(t) ? 'amber' : 'green'}`}>{children}</span>; }
function Button({ children, onClick, variant = '', type = 'button' }: {
    children: ReactNode;
    onClick?: () => void;
    variant?: string;
    type?: 'button' | 'submit';
}) { return <button type={type} className={`button ${variant}`} onClick={onClick}>{children}</button>; }
function IconButton({ label, onClick, children }: {
    label: string;
    onClick: () => void;
    children: ReactNode;
}) { return <button className="icon-button" type="button" onClick={onClick} aria-label={label} title={label}>{children}</button>; }
function csv(filename: string, rows: Record<string, unknown>[]) { if (!rows.length)
    return; const cols = Object.keys(rows[0]); const esc = (v: unknown) => { let s = typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''); if (/^[=+\-@\t\r]/.test(s))
    s = "'" + s; return '"' + s.replaceAll('"', '""') + '"'; }; const a = document.createElement('a'); const url = URL.createObjectURL(new Blob(['\uFEFF' + [cols.map(esc).join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); }
const numericColumns = new Set(['capacity','population','accepted','rejected','weight','minimum','balance','quantity','net','outstanding']);
function Table<T extends {
    id: string;
}>({ rows, columns, actions, label, filters }: {
    rows: T[];
    columns: Column<T>[];
    actions?: (v: T) => ReactNode;
    label: string;
    filters?: ReactNode;
}) { const [search, setSearch] = useState(''); const [page, setPage] = useState(0); const [sort, setSort] = useState({ key: '', asc: true }); const filtered = rows.filter(r => columns.some(c => String(c.value ? c.value(r) : (r as unknown as Values)[c.key] ?? '').toLowerCase().includes(search.toLowerCase()))); const sorted = [...filtered].sort((a, b) => { const col = columns.find(c => c.key === sort.key); if (!col)
    return 0; const x = col.value ? col.value(a) : (a as unknown as Values)[col.key] ?? ''; const y = col.value ? col.value(b) : (b as unknown as Values)[col.key] ?? ''; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * (sort.asc ? 1 : -1); }); const pages = Math.max(1, Math.ceil(sorted.length / 8)); const current = Math.min(page, pages - 1); return <section className="panel data-panel"><div className="table-toolbar"><div className="search-box"><Search size={17}/><input aria-label={`Search ${label}`} placeholder={`Search ${label.toLowerCase()}…`} value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}/></div><div className="toolbar-end">{filters}<Button variant="secondary" onClick={() => csv(`${label.replaceAll(' ', '-')}.csv`, sorted.map(r => Object.fromEntries(columns.map(c => [c.label, c.value ? c.value(r) : (r as unknown as Values)[c.key] ?? '']))))}><Download size={15}/> Export</Button></div></div><div className="table-scroll"><table><thead><tr>{columns.map(c => <th key={c.key} scope="col" className={numericColumns.has(c.key) ? 'numeric' : undefined}><button onClick={() => setSort({ key: c.key, asc: sort.key === c.key ? !sort.asc : true })}>{c.label}<span className="sort-mark">{sort.key === c.key ? (sort.asc ? <ChevronUp size={12}/> : <ChevronDown size={12}/>) : <ChevronsUpDown size={12}/>}</span></button></th>)}{actions && <th scope="col">Actions</th>}</tr></thead><tbody>{sorted.slice(current * 8, current * 8 + 8).map(r => <tr key={r.id}>{columns.map(c => <td key={c.key} className={numericColumns.has(c.key) ? 'numeric' : undefined}>{c.render ? c.render(r) : String((r as unknown as Values)[c.key] ?? '—')}</td>)}{actions && <td><div className="row-actions">{actions(r)}</div></td>}</tr>)}</tbody></table>{!sorted.length && <div className="empty"><Search size={26}/><h3>No matching records</h3><p>Try another search or add a new record.</p></div>}</div><footer className="table-footer"><span>Showing {sorted.length ? current * 8 + 1 : 0}–{Math.min((current + 1) * 8, sorted.length)} of {sorted.length} records</span><div><IconButton label="Previous page" onClick={() => setPage(Math.max(0, current - 1))}><ChevronLeft size={16}/></IconButton><span>{current + 1} / {pages}</span><IconButton label="Next page" onClick={() => setPage(Math.min(pages - 1, current + 1))}><ChevronRight size={16}/></IconButton></div></footer></section>; }
function Modal({ title, children, onClose, wide = false }: {
    title: string;
    children: ReactNode;
    onClose: () => void;
    wide?: boolean;
}) { const ref = useRef<HTMLDivElement>(null); useEffect(() => { const prior = document.activeElement as HTMLElement; const el = ref.current; el?.querySelector<HTMLElement>('input,select,textarea,button')?.focus(); function key(e: KeyboardEvent) { if (e.key === 'Escape')
    onClose(); if (e.key === 'Tab' && el) {
    const list = [...el.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea,a[href]')];
    if (e.shiftKey && document.activeElement === list[0]) {
        e.preventDefault();
        list.at(-1)?.focus();
    }
    else if (!e.shiftKey && document.activeElement === list.at(-1)) {
        e.preventDefault();
        list[0]?.focus();
    }
} } document.addEventListener('keydown', key); const old = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.removeEventListener('keydown', key); document.body.style.overflow = old; prior?.focus(); }; }, [onClose]); return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget)
    onClose(); }}><div ref={ref} className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div className="modal-header no-print"><h2 id="dialog-title">{title}</h2><IconButton label="Close dialog" onClick={onClose}><X size={20}/></IconButton></div>{children}</div></div>; }
function errorText(e: unknown) { if (e && typeof e === 'object' && 'issues' in e)
    return (e as {
        issues: {
            path: string[];
            message: string;
        }[];
    }).issues.map(x => `${x.path.join(' ')}: ${x.message}`).join('; '); return e instanceof Error ? e.message : 'Could not save this record'; }
function formSections(fields: Field[]): { title: string; fields: Field[] }[] {
    const has = (key: string) => fields.some(f => f.key === key);
    let layout: [string, string[]][];
    if (has('capacity')) layout = [
        ['Farmer details', ['name', 'phone', 'date', 'status', 'capacity', 'officer']],
        ['Farm location', ['region', 'zone', 'woreda', 'kebele', 'address']],
        ['Training and agreement', ['trainingStatus', 'trainingDate', 'agreementReference', 'agreementStart', 'agreementEnd']],
        ['Document references', ['idType', 'idReference', 'license', 'tin']]
    ];
    else if (has('delivered')) layout = [
        ['Receiving details', ['date', 'employee', 'location']],
        ['Birds and accepted weight', ['delivered', 'accepted', 'rejected', 'weight']],
        ['Quality inspection', ['reason', 'quality']]
    ];
    else if (has('population')) layout = [
        ['Visit details', ['date', 'officer']],
        ['Farm assessment', ['population', 'condition', 'readiness']],
        ['Follow-up dates', ['expected', 'next']],
        ['Observations', ['observations', 'issues', 'recommendations']]
    ];
    else if (has('price')) layout = [
        ['Collection details', ['collectionId', 'date']],
        ['Pricing and deductions', ['basis', 'price', 'deduction', 'description']]
    ];
    else if (has('batch')) layout = [
        ['Farmer and issue details', ['farmerId', 'date', 'employee', 'purpose', 'expected']],
        ['Source inventory', ['location', 'batch']]
    ];
    else layout = [['Details', fields.filter(f => f.key !== 'notes').map(f => f.key)]];
    const groups = layout.map(([title, keys]) => ({title, fields: keys.flatMap(key => fields.filter(f => f.key === key))})).filter(g => g.fields.length);
    const included = new Set(groups.flatMap(g => g.fields.map(f => f.key)));
    const other = fields.filter(f => f.key !== 'notes' && !included.has(f.key));
    if (other.length) groups.push({title:'Additional details',fields:other});
    return groups;
}
function EntryForm({title, fields, initial, onSave, onClose, children, note, leading}: {
    title: string; fields: Field[]; initial: Values; onSave:(v:Values)=>void;
    onClose:()=>void; children?:(v:Values)=>ReactNode; note?:string; leading?:ReactNode;
}) {
    const [values,setValues]=useState(initial);
    const [error,setError]=useState('');
    function submit(event:FormEvent) {
        event.preventDefault();
        try {onSave(values);onClose();} catch(e){setError(errorText(e));}
    }
    const field = (f:Field) => <label key={f.key} className={f.type==='textarea'||f.key==='farmerId'||f.key==='note'||(f.key==='readiness'&&fields.some(x=>x.key==='population'))||(f.key==='location'&&fields.some(x=>x.key==='delivered'))?'full':''}>
        <span>{f.label}{f.required!==false&&<b className="required"> *</b>}</span>
        {f.options?<select required={f.required!==false} value={values[f.key]||''} onChange={e=>setValues({...values,[f.key]:e.target.value})}>
            <option value="">Select {f.label.toLowerCase()}</option>{f.options.map(o=>typeof o==='string'?<option key={o}>{o}</option>:<option key={o.value} value={o.value}>{o.label}</option>)}
        </select>:f.type==='textarea'?<textarea required={f.required!==false} value={values[f.key]||''} onChange={e=>setValues({...values,[f.key]:e.target.value})}/>
        :<input type={f.type||'text'} required={f.required!==false} value={values[f.key]??''} min={f.min} step={f.step} onChange={e=>setValues({...values,[f.key]:e.target.value})}/>}
        {f.hint&&<small>{f.hint}</small>}
    </label>;
    const notes=fields.filter(f=>f.key==='notes');
    return <Modal title={title} onClose={onClose} wide>
        <form onSubmit={submit} className="entry-form">
            {note&&<p className="form-note"><AlertCircle size={17}/>{note}</p>}
            {error&&<div role="alert" className="error">{error}</div>}
            {leading}
            {formSections(fields).map(group=><fieldset className="form-section" key={group.title}><legend>{group.title}</legend><div className="form-grid">{group.fields.map(field)}</div></fieldset>)}
            {children?.(values)}
            {!!notes.length&&<div className="form-section notes-section"><div className="form-grid">{notes.map(field)}</div></div>}
            <div className="form-footer"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit"><Check size={16}/>{title.toLowerCase().includes('draft')?'Save draft':'Save record'}</Button></div>
        </form>
    </Modal>;
}
function FarmerCycleFields({s,farmer,cycle,onFarmer,onCycle,optionalCycle=false}:{
    s:State;farmer:string;cycle:string;onFarmer:(value:string)=>void;onCycle:(value:string)=>void;optionalCycle?:boolean;
}) {
    return <fieldset className="form-section"><legend>Farmer and cycle</legend><div className="form-grid">
        <label><span>Farmer <b className="required">*</b></span><select required value={farmer} onChange={e=>{onFarmer(e.target.value);onCycle('');}}><option value="">Select farmer</option>{farmerOptions(s).map(f=><option key={f.value} value={f.value}>{f.label}</option>)}</select></label>
        <label><span>Related cycle {!optionalCycle&&<b className="required">*</b>}</span><select required={!optionalCycle} value={cycle} onChange={e=>onCycle(e.target.value)}><option value="">{optionalCycle?'General farm visit':'Select cycle'}</option>{s.cycles.filter(c=>c.farmerId===farmer).map(c=><option key={c.id} value={c.id}>{c.id}</option>)}</select></label>
    </div></fieldset>;
}

function Doc({ title, reference, children, onClose }: {
    title: string;
    reference: string;
    children: ReactNode;
    onClose: () => void;
}) { return <Modal title={title} onClose={onClose} wide><div className="document"><div className="doc-brand"><div><img className="doc-logo" src="/Beki-Farm/logo-web.png" alt="Beki Farm logo"/><strong>BEKI FARM</strong><span>FARM TO TABLE</span></div><div><h2>{title}</h2><p>{reference}</p><span className="badge amber">Demonstration document</span></div></div>{children}<div className="signature-row"><span>Prepared by __________________</span><span>Received / approved by __________________</span></div><p className="doc-foot">Fictional demonstration data · Beki Farm Poultry Outgrower Management</p></div><div className="form-footer no-print"><Button variant="secondary" onClick={onClose}>Close</Button><Button onClick={() => window.print()}><Printer size={16}/> Print A4 document</Button></div></Modal>; }
function DetailGrid({ rows }: {
    rows: [
        string,
        ReactNode
    ][];
}) { return <dl className="detail-grid">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '—'}</dd></div>)}</dl>; }
function MiniList({ rows }: {
    rows: string[][];
}) { return <div className="mini-list">{rows.length ? rows.map(([a, b, c]) => <div key={a}><strong>{a}</strong><span>{b}</span><p>{c}</p></div>) : <p className="empty">No records yet.</p>}</div>; }
function StatusFilter({ values, value, set }: {
    values: string[];
    value: string;
    set: (v: string) => void;
}) { return <select aria-label="Filter status" value={value} onChange={e => set(e.target.value)}>{values.map(x => <option key={x}>{x}</option>)}</select>; }
const readiness = ['Growing', 'Requires attention', 'Ready for collection', 'Collection scheduled', 'Collection completed'];
const dateField = (key = 'date', label = 'Date'): Field => ({ key, label, type: 'date' });
const textField = (key: string, label: string, required = true): Field => ({ key, label, required });
const numField = (key: string, label: string, min = 0, step = '1'): Field => ({ key, label, type: 'number', min, step });
const optionField = (key: string, label: string, options: Field['options'], required = true): Field => ({ key, label, options, required });
const noteField = (key = 'notes', label = 'Notes'): Field => ({ key, label, type: 'textarea', required: false });
const flatten = (o: object) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v ?? '')]));
type Context = {
    s: State;
    act: (fn: (draft: State) => void, message?: string) => void;
    ask: (title: string, fn: () => void, body?: string) => void;
    open: (v: ReactNode) => void;
    close: () => void;
};
const farmerOptions = (s: State) => s.farmers.filter(f => f.status === 'Approved' || f.status === 'Active').map(f => ({ value: f.id, label: f.name }));
function FarmerProfile({ s, farmer: f, close }: {
    s: State;
    farmer: Farmer;
    close: () => void;
}) { const [tab, setTab] = useState('Overview'); const tabs = ['Overview', 'Documents & agreement', 'Distributions', 'Monitoring', 'Collections', 'Settlements']; return <Doc title="Farmer profile" reference={f.id} onClose={close}><div className="profile-intro"><div><h2>{f.name}</h2><p>{f.woreda}, {f.zone} · {f.region}</p></div><Badge>{f.status}</Badge></div><div className="tabs no-print">{tabs.map(t => <button key={t} className={t === tab ? 'selected' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>{tab === 'Overview' ? <DetailGrid rows={[["Phone", f.phone], ["Registered", f.date], ["Capacity", `${D.num(f.capacity)} birds`], ["Field officer", f.officer], ["Training", f.training.status], ["Kebele", f.kebele], ["Farm address", f.address], ["Notes", f.notes]]}/> : tab === 'Documents & agreement' ? <><p className="callout">Document references are fictional. No real identity documents are stored.</p><DetailGrid rows={[["ID type", f.idType], ["ID reference", f.idReference], ["Business license", f.license], ["TIN", f.tin], ["Agreement", f.agreement.reference], ["Agreement period", `${f.agreement.start} to ${f.agreement.end}`], ["Training", `${f.training.status} ${f.training.date}`]]}/></> : tab === 'Distributions' ? <MiniList rows={s.distributions.filter(d => d.farmerId === f.id).map(d => [d.id, d.date, `${d.lines.map(l => `${l.quantity} ${s.items.find(i => i.id === l.itemId)?.unit} ${s.items.find(i => i.id === l.itemId)?.name}`).join(', ')} · ${d.status}`])}/> : tab === 'Monitoring' ? <MiniList rows={s.visits.filter(v => v.farmerId === f.id).map(v => [v.id, v.date, `${v.readiness} · ${v.observations}`])}/> : tab === 'Collections' ? <MiniList rows={s.collections.filter(c => c.farmerId === f.id).map(c => [c.id, c.date, `${c.accepted} accepted / ${c.rejected} rejected · ${c.weight} kg · ${c.status}`])}/> : <MiniList rows={s.settlements.filter(v => v.farmerId === f.id).map(v => [v.id, v.date, `${D.money(D.amounts(s, v).net)} payable · ${D.settlementStatus(s, v)}`])}/>}</Doc>; }
function Farmers(ctx: Context) {
    const { s, act, ask, open, close } = ctx;
    const [filter, setFilter] = useState('All statuses');
    function edit(f?: Farmer) { const record: Farmer = f || { id: D.uid('FRM'), name: '', phone: '', idType: 'Demo ID', idReference: '', region: 'Oromia', zone: 'East Shewa', woreda: '', kebele: '', address: '', capacity: 500, license: '', tin: '', date: D.today(), officer: D.officers[0], training: { status: 'Not started', date: '' }, agreement: { reference: '', start: '', end: '' }, status: 'Pending verification', notes: '' }; open(<EntryForm title={f ? 'Edit farmer' : 'Register farmer'} onClose={close} initial={{ ...flatten(record), trainingStatus: record.training.status, trainingDate: record.training.date, agreementReference: record.agreement.reference, agreementStart: record.agreement.start, agreementEnd: record.agreement.end }} fields={[textField('name', 'Full name'), textField('phone', 'Demo contact reference'), dateField('date', 'Registration date'), optionField('status', 'Farmer status', ['Pending verification', 'Approved', 'Active', 'Inactive']), textField('region', 'Region'), textField('zone', 'Zone'), textField('woreda', 'Woreda'), textField('kebele', 'Kebele', false), textField('address', 'Farm address', false), numField('capacity', 'Farm capacity (birds)', 1), optionField('officer', 'Field officer', D.officers), optionField('trainingStatus', 'Training status', ['Not started', 'Scheduled', 'Completed']), { ...dateField('trainingDate', 'Training date'), required: false }, textField('idType', 'Identification type', false), textField('idReference', 'Fictional ID reference', false), textField('license', 'Demo business license', false), textField('tin', 'Demo TIN', false), textField('agreementReference', 'Agreement reference', false), { ...dateField('agreementStart', 'Agreement start'), required: false }, { ...dateField('agreementEnd', 'Agreement end'), required: false }, noteField()]} note="Use fictional contact and document references. Data is saved only in this browser." onSave={v => act(d => D.saveFarmer(d, { ...record, ...v, capacity: Number(v.capacity), status: v.status as Farmer['status'], training: { status: v.trainingStatus as Farmer['training']['status'], date: v.trainingDate }, agreement: { reference: v.agreementReference, start: v.agreementStart, end: v.agreementEnd } }), 'Farmer saved')}/>); }
    return <><div className="section-heading"><div><h2>Farmer registry <span className="count">{s.farmers.length}</span></h2><p>Registered outgrowers and assigned field officers.</p></div><Button onClick={() => edit()}><Plus size={17}/> Register farmer</Button></div><div className="metric-strip">{[['Active farmers', s.farmers.filter(f => f.status === 'Active').length], ['Awaiting verification', s.farmers.filter(f => f.status === 'Pending verification').length], ['Training completed', s.farmers.filter(f => f.training.status === 'Completed').length], ['Field officers', D.officers.length]].map(([k, v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div><Table label="Farmers" rows={s.farmers.filter(f => filter === 'All statuses' || f.status === filter)} filters={<StatusFilter values={['All statuses', 'Pending verification', 'Approved', 'Active', 'Inactive']} value={filter} set={setFilter}/>} columns={[{ key: 'name', label: 'Farmer', render: f => <button className="person-cell" onClick={() => open(<FarmerProfile s={s} farmer={f} close={close}/>)}><span><strong>{f.name}</strong><small>{f.id}</small></span></button> }, { key: 'woreda', label: 'Location', render: f => <span>{f.woreda}<small>{f.zone}</small></span> }, { key: 'capacity', label: 'Capacity', value: f => f.capacity, render: f => `${f.capacity} birds` }, { key: 'officer', label: 'Field officer' }, { key: 'training', label: 'Training', value: f => f.training.status, render: f => <Badge>{f.training.status}</Badge> }, { key: 'status', label: 'Status', render: f => <Badge>{f.status}</Badge> }]} actions={f => <><IconButton label={`View ${f.name}`} onClick={() => open(<FarmerProfile s={s} farmer={f} close={close}/>)}><Eye size={16}/></IconButton><IconButton label={`Edit ${f.name}`} onClick={() => edit(f)}><Pencil size={15}/></IconButton>{f.status !== 'Inactive' && <IconButton label={`Archive ${f.name}`} onClick={() => ask('Archive farmer', () => act(d => D.saveFarmer(d, { ...f, status: 'Inactive' }), 'Farmer archived'), 'History is retained. Edit the status to reactivate this farmer.')}><RotateCcw size={15}/></IconButton>}</>}/></>;
}
function DistributionForm({ ctx, record }: {
    ctx: Context;
    record: Distribution;
}) { const [lines, setLines] = useState(record.lines); const { s, act, close } = ctx; return <EntryForm title="Resource distribution draft" onClose={close} initial={flatten(record)} fields={[optionField('farmerId', 'Farmer', farmerOptions(s)), dateField(), optionField('location', 'Source store', D.locations), textField('batch', 'Batch reference'), textField('purpose', 'Purpose'), { ...dateField('expected', 'Expected collection'), required: false }, optionField('employee', 'Responsible employee', D.officers), noteField()]} note="Confirm the saved draft to issue stock. Resources do not automatically create farmer debt." onSave={v => act(d => D.saveDistribution(d, { ...record, ...v, lines, status: 'Draft' }), 'Distribution draft saved')}>{v => <div className="line-items"><div className="subhead"><h3>Resource items</h3><Button variant="text" onClick={() => setLines([...lines, { itemId: '', quantity: 1 }])}><Plus size={15}/> Add item</Button></div>{lines.map((l, i) => <div className="resource-line" key={i}><label><span>Inventory item</span><select aria-label={`Resource item ${i + 1}`} required value={l.itemId} onChange={e => setLines(lines.map((x, n) => n === i ? { ...x, itemId: e.target.value } : x))}><option value="">Select item</option>{s.items.filter(x => x.active && x.category !== 'Mature chickens').map(x => <option key={x.id} value={x.id}>{x.name} ({x.unit})</option>)}</select><small>{l.itemId ? `${D.num(D.balance(s, l.itemId, v.location))} ${s.items.find(x => x.id === l.itemId)?.unit} available` : ''}</small></label><label><span>Quantity</span><input aria-label={`Resource quantity ${i + 1}`} type="number" min="0.001" step="0.001" required value={l.quantity} onChange={e => setLines(lines.map((x, n) => n === i ? { ...x, quantity: Number(e.target.value) } : x))}/></label><IconButton label={`Remove resource ${i + 1}`} onClick={() => setLines(lines.filter((_, n) => n !== i))}><X size={16}/></IconButton></div>)}</div>}</EntryForm>; }
function Distributions(ctx: Context) {
    const { s, act, ask, open, close } = ctx;
    const [status, setStatus] = useState('All statuses');
    function show(d: Distribution) { open(<Doc title="Resource distribution receipt" reference={d.id} onClose={close}><DetailGrid rows={[["Farmer", D.farmerName(s, d.farmerId)], ["Date", d.date], ["Status", d.status], ["Store", d.location], ["Batch", d.batch], ["Employee", d.employee], ["Expected collection", d.expected], ["Purpose", d.purpose]]}/><table className="doc-table"><thead><tr><th>Resource</th><th>Quantity</th><th>Unit</th></tr></thead><tbody>{d.lines.map(l => <tr key={l.itemId}><td>{s.items.find(i => i.id === l.itemId)?.name}</td><td>{l.quantity}</td><td>{s.items.find(i => i.id === l.itemId)?.unit}</td></tr>)}</tbody></table><p>{d.notes}</p><p className="callout">This receipt does not establish farmer debt or resource ownership.</p></Doc>); }
    return <><div className="section-heading"><div><h2>Distribution records</h2><p>Chicks, feed, and support resources · illustrative categories</p></div><Button onClick={() => open(<DistributionForm ctx={ctx} record={{ id: D.uid('DST'), farmerId: '', date: D.today(), location: D.locations[0], batch: '', purpose: 'Outgrower support', expected: '', employee: D.officers[0], notes: '', lines: [{ itemId: 'ITM-CHICKS', quantity: 500 }], status: 'Draft' }}/>)}><Plus size={17}/> New distribution</Button></div><Table label="Distributions" rows={s.distributions.filter(d => status === 'All statuses' || d.status === status)} filters={<StatusFilter values={['All statuses', 'Draft', 'Confirmed', 'Cancelled']} value={status} set={setStatus}/>} columns={[{ key: 'id', label: 'Reference' }, { key: 'farmerId', label: 'Farmer', value: d => D.farmerName(s, d.farmerId), render: d => D.farmerName(s, d.farmerId) }, { key: 'date', label: 'Date' }, { key: 'lines', label: 'Resources', value: d => d.lines.map(l => s.items.find(i => i.id === l.itemId)?.name).join(', '), render: d => <span>{d.lines.length} items<small>{d.lines.map(l => `${l.quantity} ${s.items.find(i => i.id === l.itemId)?.unit}`).join(' · ')}</small></span> }, { key: 'location', label: 'Store' }, { key: 'status', label: 'Status', render: d => <Badge>{d.status}</Badge> }]} actions={d => <><IconButton label={`View receipt ${d.id}`} onClick={() => show(d)}><Eye size={16}/></IconButton>{d.status === 'Draft' && <><IconButton label={`Edit ${d.id}`} onClick={() => open(<DistributionForm ctx={ctx} record={d}/>)}><Pencil size={15}/></IconButton><Button variant="compact" onClick={() => ask('Confirm distribution', () => act(s => D.confirmDistribution(s, d.id), 'Stock issued'), 'This deducts resources from the selected store.')}>Confirm</Button></>}{d.status !== 'Cancelled' && <IconButton label={`Cancel ${d.id}`} onClick={() => ask('Cancel distribution', () => act(s => D.cancelDistribution(s, d.id), 'Distribution cancelled'), 'Confirmed stock is reversed. Cycles with visits or collections must retain their source.')}><RotateCcw size={15}/></IconButton>}</>}/></>;
}
function MonitoringForm({ctx,visit}:{ctx:Context;visit:MonitoringVisit}) {
    const {s,act,close}=ctx;
    const [farmer,setFarmer]=useState(visit.farmerId);
    const [cycle,setCycle]=useState(visit.cycleId);
    return <EntryForm title="Record monitoring visit" initial={flatten(visit)} onClose={close}
        leading={<FarmerCycleFields s={s} farmer={farmer} cycle={cycle} onFarmer={setFarmer} onCycle={setCycle} optionalCycle/>}
        fields={[dateField(),optionField('officer','Field officer',D.officers),numField('population','Estimated chicken population'),optionField('condition','Farm condition',['Good','Satisfactory','Follow-up required']),optionField('readiness','Collection readiness',readiness),{...dateField('expected','Expected collection date'),required:false},{...dateField('next','Next visit date'),required:false},noteField('observations','Observations'),noteField('issues','Identified issues'),noteField('recommendations','Recommendations')]}
        onSave={v=>act(d=>D.saveVisit(d,{...visit,...v,farmerId:farmer,cycleId:cycle,population:Number(v.population)}),'Field visit saved')}
        note="Population estimates are observations and do not change warehouse stock."/>;
}

function Monitoring(ctx: Context) { const { s, open, close } = ctx; const [filter, setFilter] = useState('All statuses'); const latest = s.farmers.map(f => D.latestVisit(s, f.id)).filter(Boolean); return <><div className="section-heading"><div><h2>Field visits & readiness</h2><p>Recorded visits and latest collection readiness.</p></div><Button onClick={() => open(<MonitoringForm ctx={ctx} visit={{ id: D.uid('VIS'), farmerId: '', cycleId: '', date: D.today(), officer: D.officers[0], population: 0, condition: 'Good', issues: '', observations: '', recommendations: '', expected: '', next: '', readiness: 'Growing' }}/>)}><Plus size={17}/> Record field visit</Button></div><div className="metric-strip"><div><span>Visits recorded</span><strong>{s.visits.length}</strong></div><div><span>Ready for collection</span><strong>{latest.filter(v => v.readiness === 'Ready for collection').length}</strong></div><div><span>Requires attention</span><strong>{latest.filter(v => v.readiness === 'Requires attention').length}</strong></div><div><span>Overdue follow-ups</span><strong>{latest.filter(v => v.next && v.next < D.today() && v.readiness !== 'Collection completed').length}</strong></div></div><Table label="Monitoring visits" rows={s.visits.filter(v => filter === 'All statuses' || v.readiness === filter).sort((a, b) => b.date.localeCompare(a.date))} filters={<StatusFilter values={['All statuses', ...readiness]} value={filter} set={setFilter}/>} columns={[{ key: 'farmerId', label: 'Farmer', value: v => D.farmerName(s, v.farmerId), render: v => <span><strong>{D.farmerName(s, v.farmerId)}</strong><small>{v.id}</small></span> }, { key: 'date', label: 'Visit date' }, { key: 'officer', label: 'Field officer' }, { key: 'population', label: 'Estimated birds', value: v => v.population }, { key: 'next', label: 'Next visit', render: v => <span>{v.next || '—'}{v.next < D.today() && v.next && D.latestVisit(s, v.farmerId)?.id === v.id && v.readiness !== 'Collection completed' && <small className="text-red">Overdue</small>}</span> }, { key: 'readiness', label: 'Readiness', render: v => <Badge>{v.readiness}</Badge> }]} actions={v => <><IconButton label={`View visit ${v.id}`} onClick={() => open(<Doc title="Farmer monitoring report" reference={v.id} onClose={close}><DetailGrid rows={[["Farmer", D.farmerName(s, v.farmerId)], ["Cycle", v.cycleId], ["Date", v.date], ["Field officer", v.officer], ["Estimated population", `${v.population} birds`], ["Farm condition", v.condition], ["Readiness", v.readiness], ["Expected collection", v.expected], ["Next visit", v.next], ["Observations", v.observations], ["Issues", v.issues], ["Recommendations", v.recommendations]]}/></Doc>)}><Eye size={16}/></IconButton><IconButton label={`Edit visit ${v.id}`} onClick={() => open(<MonitoringForm ctx={ctx} visit={v}/>)}><Pencil size={15}/></IconButton></>}/></>; }
function CollectionForm({ctx,record}:{ctx:Context;record:ChickenCollection}) {
    const {s,act,close}=ctx;
    const [farmer,setFarmer]=useState(record.farmerId);
    const [cycle,setCycle]=useState(record.cycleId);
    return <EntryForm title="Chicken collection draft" onClose={close} initial={flatten(record)}
        leading={<FarmerCycleFields s={s} farmer={farmer} cycle={cycle} onFarmer={setFarmer} onCycle={setCycle}/>}
        fields={[dateField(),optionField('location','Receiving location',D.locations),numField('delivered','Birds delivered',1),numField('accepted','Birds accepted'),numField('rejected','Birds rejected'),numField('weight','Total accepted weight (kg)',0,'0.01'),textField('reason','Rejection reason',false),optionField('employee','Receiving employee',D.officers),noteField('quality','Quality observations'),noteField()]}
        onSave={v=>act(d=>D.saveCollection(d,{...record,...v,farmerId:farmer,cycleId:cycle,delivered:Number(v.delivered),accepted:Number(v.accepted),rejected:Number(v.rejected),weight:Number(v.weight),status:'Draft'}),'Collection draft saved')}
        note="Save a draft, then receive it to add accepted birds to stock. Partial collections are supported.">
        {v=><div className="calculation"><span>Average accepted weight<strong>{Number(v.accepted)>0?D.num(Number(v.weight)/Number(v.accepted)):0} kg / bird</strong></span><span>Quantity check<strong>{Number(v.accepted)+Number(v.rejected)} / {v.delivered} delivered</strong></span></div>}
    </EntryForm>;
}

function Collections(ctx: Context) { const { s, act, ask, open, close } = ctx; const [filter, setFilter] = useState('All statuses'); return <><div className="section-heading"><div><h2>Chicken receiving records</h2><p>Accepted birds enter stock. Rejected birds stay outside available inventory.</p></div><Button onClick={() => open(<CollectionForm ctx={ctx} record={{ id: D.uid('COL'), farmerId: '', cycleId: '', date: D.today(), location: D.locations[2], delivered: 0, accepted: 0, rejected: 0, weight: 0, reason: '', quality: '', employee: D.officers[0], notes: '', status: 'Draft' }}/>)}><Plus size={17}/> New collection</Button></div><div className="metric-strip"><div><span>Accepted birds</span><strong>{D.num(s.collections.filter(c => c.status === 'Received').reduce((a, c) => a + c.accepted, 0))}</strong></div><div><span>Accepted weight</span><strong>{D.num(s.collections.filter(c => c.status === 'Received').reduce((a, c) => a + c.weight, 0))} kg</strong></div><div><span>Rejected birds</span><strong>{s.collections.filter(c => c.status === 'Received').reduce((a, c) => a + c.rejected, 0)}</strong></div><div><span>Draft receipts</span><strong>{s.collections.filter(c => c.status === 'Draft').length}</strong></div></div><Table label="Collections" rows={s.collections.filter(c => filter === 'All statuses' || c.status === filter)} filters={<StatusFilter values={['All statuses', 'Draft', 'Received', 'Cancelled']} value={filter} set={setFilter}/>} columns={[{ key: 'id', label: 'Reference' }, { key: 'farmerId', label: 'Farmer', value: c => D.farmerName(s, c.farmerId), render: c => D.farmerName(s, c.farmerId) }, { key: 'date', label: 'Date' }, { key: 'accepted', label: 'Accepted', value: c => c.accepted, render: c => `${c.accepted} birds` }, { key: 'rejected', label: 'Rejected', value: c => c.rejected }, { key: 'weight', label: 'Weight', value: c => c.weight, render: c => `${D.num(c.weight)} kg` }, { key: 'status', label: 'Status', render: c => <Badge>{c.status}</Badge> }]} actions={c => <><IconButton label={`View receipt ${c.id}`} onClick={() => open(<Doc title="Chicken receiving receipt" reference={c.id} onClose={close}><DetailGrid rows={[["Farmer", D.farmerName(s, c.farmerId)], ["Cycle", c.cycleId], ["Date", c.date], ["Store", c.location], ["Status", c.status], ["Employee", c.employee], ["Delivered", `${c.delivered} birds`], ["Accepted", `${c.accepted} birds`], ["Rejected", `${c.rejected} birds`], ["Accepted weight", `${c.weight} kg`], ["Average accepted weight", `${c.accepted ? D.num(c.weight / c.accepted) : 0} kg / bird`], ["Rejection reason", c.reason], ["Quality", c.quality], ["Notes", c.notes]]}/></Doc>)}><Eye size={16}/></IconButton>{c.status === 'Draft' && <><IconButton label={`Edit ${c.id}`} onClick={() => open(<CollectionForm ctx={ctx} record={c}/>)}><Pencil size={15}/></IconButton><Button variant="compact" onClick={() => ask('Receive chickens', () => act(s => D.receiveCollection(s, c.id), 'Accepted birds added to stock'), 'The receipt becomes locked and accepted birds are posted to inventory.')}>Receive</Button></>}{c.status !== 'Cancelled' && <IconButton label={`Cancel ${c.id}`} onClick={() => ask('Cancel collection', () => act(s => D.cancelCollection(s, c.id), 'Collection reversed'), 'Received stock is reversed. A linked settlement must be cancelled first.')}><RotateCcw size={15}/></IconButton>}</>}/></>; }
function Inventory(ctx: Context) {
    const { s, act, open, close } = ctx;
    const [tab, setTab] = useState('Stock overview');
    const [location, setLocation] = useState('All locations');
    const [category, setCategory] = useState('All categories');
    function stock(type: string) { open(<EntryForm title={type} onClose={close} initial={{ itemId: '', location: D.locations[0], quantity: '', type, note: '', date: D.today() }} fields={[optionField('itemId', 'Inventory item', s.items.filter(i => i.active).map(i => ({ value: i.id, label: `${i.name} (${i.unit})` }))), optionField('location', 'Store', D.locations), dateField(), numField('quantity', type === 'Stock receipt' ? 'Quantity received' : 'Quantity change (use negative to reduce)', type === 'Stock receipt' ? 0.001 : -999999, '0.001'), textField('note', 'Reason / authorization reference')]} note={type === 'Stock receipt' ? 'Receipts increase stock in the selected store.' : 'An explicit reason is required. Negative balances are prevented.'} onSave={v => act(d => D.addStock(d, v.itemId, v.location, Number(v.quantity), type, v.note, v.date), 'Stock movement saved')}/>); }
    function itemForm(item?: InventoryItem) { const record = item || { id: D.uid('ITM'), name: '', category: 'Feed', unit: 'kg', minimum: 0, active: true }; open(<EntryForm title={item ? 'Edit inventory item' : 'New inventory item'} onClose={close} initial={flatten(record)} fields={[textField('name', 'Item name'), optionField('category', 'Category', ['Chicks', 'Feed', 'Medicine', 'Vaccines', 'Equipment', 'Mature chickens']), optionField('unit', 'Unit', ['birds', 'kg', 'doses', 'pieces', 'litres']), numField('minimum', 'Minimum stock per store', 0, '0.001'), optionField('active', 'Active', ['true', 'false'])]} note="Once an item has movements, its unit cannot change." onSave={v => act(d => D.saveItem(d, { ...record, name: v.name, category: v.category, unit: v.unit, minimum: Number(v.minimum), active: v.active === 'true' }), 'Item saved')}/>); }
    const movements = s.movements.filter(m => location === 'All locations' || m.location === location).sort((a, b) => b.date.localeCompare(a.date));
    const rows = s.items.filter(i => (category === 'All categories' || i.category === category));
    return <><div className="section-heading"><div><h2>Stock & movements</h2><p>Balances calculated from the movement ledger, with units kept separate.</p></div><div className="button-group"><Button variant="secondary" onClick={() => stock('Authorized stock adjustment')}>Adjust stock</Button><Button onClick={() => stock('Stock receipt')}><Plus size={17}/> Stock receipt</Button></div></div><div className="tabs"><button className={tab === 'Stock overview' ? 'selected' : ''} onClick={() => setTab('Stock overview')}>Stock overview</button><button className={tab === 'Movement history' ? 'selected' : ''} onClick={() => setTab('Movement history')}>Movement history</button></div>{tab === 'Stock overview' ? <><div className="section-heading small"><span>{s.items.length} registered items · {D.locations.length} stores</span><Button variant="text" onClick={() => itemForm()}><Plus size={15}/> Add item</Button></div><Table label="Inventory" rows={rows} filters={<><select aria-label="Inventory location" value={location} onChange={e => setLocation(e.target.value)}>{['All locations', ...D.locations].map(l => <option key={l}>{l}</option>)}</select><select aria-label="Inventory category" value={category} onChange={e => setCategory(e.target.value)}>{['All categories', 'Chicks', 'Feed', 'Medicine', 'Vaccines', 'Equipment', 'Mature chickens'].map(c => <option key={c}>{c}</option>)}</select></>} columns={[{ key: 'name', label: 'Item', render: i => <span><strong>{i.name}</strong><small>{i.id}</small></span> }, { key: 'category', label: 'Category' }, { key: 'unit', label: 'Unit' }, { key: 'balance', label: 'Available quantity', value: i => D.balance(s, i.id, location === 'All locations' ? undefined : location), render: i => <strong>{D.num(D.balance(s, i.id, location === 'All locations' ? undefined : location))} {i.unit}</strong> }, { key: 'minimum', label: 'Minimum / store', value: i => i.minimum }, { key: 'active', label: 'Stock status', value: i => i.active ? 'Active' : 'Inactive', render: i => <Badge>{!i.active ? 'Inactive' : D.locations.filter(l => location === 'All locations' || l === location).some(l => D.balance(s, i.id, l) < i.minimum) ? 'Low stock' : 'In stock'}</Badge> }]} actions={i => <IconButton label={`Edit ${i.name}`} onClick={() => itemForm(i)}><Pencil size={15}/></IconButton>}/></> : <><div className="section-heading small"><p>Confirmed stock movements and reversals remain in the ledger.</p><Button variant="secondary" onClick={() => open(<Doc title="Inventory movement report" reference={`${location} · ${D.today()}`} onClose={close}><MiniList rows={movements.map(m => [m.id, `${m.date} · ${m.location}`, `${s.items.find(i => i.id === m.itemId)?.name}: ${m.quantity > 0 ? '+' : ''}${m.quantity} ${s.items.find(i => i.id === m.itemId)?.unit} · ${m.type} · ${m.source} · ${m.note}`])}/></Doc>)}><Printer size={16}/> Print report</Button></div><Table label="Stock movements" rows={movements} filters={<select aria-label="Movement location" value={location} onChange={e => setLocation(e.target.value)}>{['All locations', ...D.locations].map(l => <option key={l}>{l}</option>)}</select>} columns={[{ key: 'date', label: 'Date' }, { key: 'itemId', label: 'Item', value: m => s.items.find(i => i.id === m.itemId)?.name || '', render: m => s.items.find(i => i.id === m.itemId)?.name }, { key: 'location', label: 'Store' }, { key: 'quantity', label: 'Change', value: m => m.quantity, render: m => <strong className={m.quantity > 0 ? 'text-green' : 'text-red'}>{m.quantity > 0 ? '+' : ''}{D.num(m.quantity)} {s.items.find(i => i.id === m.itemId)?.unit}</strong> }, { key: 'type', label: 'Movement type' }, { key: 'source', label: 'Source reference' }, { key: 'note', label: 'Reason' }]}/></>}</>;
}
function SettlementForm({ ctx, record }: {
    ctx: Context;
    record: FarmerSettlement;
}) { const { s, act, close } = ctx; return <EntryForm title="Illustrative farmer settlement" onClose={close} initial={flatten(record)} note="Pricing, deductions, and resource ownership are not confirmed Beki Farm policy. These calculations are illustrative." fields={[optionField('collectionId', 'Received collection', s.collections.filter(c => c.status === 'Received' && !s.settlements.some(v => v.collectionId === c.id && v.id !== record.id && v.status !== 'Cancelled')).map(c => ({ value: c.id, label: `${c.id} · ${D.farmerName(s, c.farmerId)}` }))), dateField(), optionField('basis', 'Pricing basis', ['per chicken', 'per kilogram']), numField('price', 'Illustrative unit price (ETB)', 0.01, '0.01'), numField('deduction', 'Authorized deduction (ETB)', 0, '0.01'), textField('description', 'Deduction description', false), noteField()]} onSave={v => { const c = s.collections.find(c => c.id === v.collectionId); act(d => D.saveSettlement(d, { ...record, ...v, farmerId: c?.farmerId || '', basis: v.basis as FarmerSettlement['basis'], price: Number(v.price), deduction: Number(v.deduction), status: 'Draft', payments: [] }), 'Settlement draft saved'); }}>{v => { const a = D.amounts(s, { ...record, collectionId: v.collectionId, basis: v.basis as FarmerSettlement['basis'], price: Number(v.price), deduction: Number(v.deduction) }); return <div className="calculation"><span>Gross amount<strong>{D.money(a.gross)}</strong></span><span>Illustrative net payable<strong>{D.money(a.net)}</strong></span></div>; }}</EntryForm>; }
function Settlements(ctx: Context) {
    const { s, act, ask, open, close } = ctx;
    const [filter, setFilter] = useState('All statuses');
    function show(v: FarmerSettlement) { const a = D.amounts(s, v); const c = s.collections.find(c => c.id === v.collectionId)!; open(<Doc title="Farmer settlement statement" reference={v.id} onClose={close}><p className="callout">Illustrative calculation · subject to client policy approval · no real payment processed</p><DetailGrid rows={[["Farmer", D.farmerName(s, v.farmerId)], ["Date", v.date], ["Collection", v.collectionId], ["Status", D.settlementStatus(s, v)], ["Accepted birds", c.accepted], ["Accepted weight", `${c.weight} kg`], ["Pricing basis", v.basis], ["Illustrative unit price", D.money(v.price)], ["Gross", D.money(a.gross)], ["Authorized deduction", `${D.money(v.deduction)} · ${v.description}`], ["Net payable", D.money(a.net)], ["Simulated payments", D.money(a.paid)], ["Outstanding", D.money(a.outstanding)], ["Notes", v.notes]]}/><h3>Simulated payment history</h3><MiniList rows={v.payments.map(p => [p.id, p.date, `${D.money(p.amount)} · ${p.reference}`])}/></Doc>); }
    function pay(v: FarmerSettlement) { open(<EntryForm title="Record simulated payment" initial={{ date: D.today(), amount: String(D.amounts(s, v).outstanding), reference: '' }} onClose={close} note="No money is transferred. This records a demonstration payment only." fields={[dateField(), numField('amount', 'Amount (ETB)', 0.01, '0.01'), textField('reference', 'Simulated payment reference')]} onSave={p => act(d => D.paySettlement(d, v.id, { id: D.uid('PAY'), date: p.date, amount: Number(p.amount), reference: p.reference }), 'Simulated payment saved')}/>); }
    const payable = s.settlements.filter(v => v.status !== 'Cancelled');
    return <><p className="callout"><AlertCircle size={17}/> Illustrative settlement policy. Unit prices and deductions require client confirmation.</p><div className="section-heading"><div><h2>Farmer settlements</h2><p>Collection-based statements and simulated payments.</p></div><Button onClick={() => open(<SettlementForm ctx={ctx} record={{ id: D.uid('SET'), farmerId: '', collectionId: '', date: D.today(), basis: 'per chicken', price: 350, deduction: 0, description: '', notes: 'Illustrative only; subject to client approval.', status: 'Draft', payments: [] }}/>)}><Plus size={17}/> Create settlement</Button></div><div className="metric-strip"><div><span>Illustrative net payable</span><strong>{D.money(payable.reduce((a, v) => a + D.amounts(s, v).net, 0))}</strong></div><div><span>Simulated payments</span><strong>{D.money(payable.reduce((a, v) => a + D.amounts(s, v).paid, 0))}</strong></div><div><span>Approved outstanding</span><strong>{D.money(payable.filter(v => v.status === 'Approved').reduce((a, v) => a + D.amounts(s, v).outstanding, 0))}</strong></div><div><span>Pending approval</span><strong>{payable.filter(v => v.status === 'Pending approval').length}</strong></div></div><Table label="Settlements" rows={s.settlements.filter(v => filter === 'All statuses' || D.settlementStatus(s, v) === filter)} filters={<StatusFilter values={['All statuses', 'Draft', 'Pending approval', 'Approved', 'Partially paid', 'Paid', 'Cancelled']} value={filter} set={setFilter}/>} columns={[{ key: 'id', label: 'Reference' }, { key: 'farmerId', label: 'Farmer', value: v => D.farmerName(s, v.farmerId), render: v => D.farmerName(s, v.farmerId) }, { key: 'collectionId', label: 'Collection' }, { key: 'net', label: 'Net payable', value: v => D.amounts(s, v).net, render: v => D.money(D.amounts(s, v).net) }, { key: 'outstanding', label: 'Outstanding', value: v => D.amounts(s, v).outstanding, render: v => D.money(D.amounts(s, v).outstanding) }, { key: 'status', label: 'Status', value: v => D.settlementStatus(s, v), render: v => <Badge>{D.settlementStatus(s, v)}</Badge> }]} actions={v => <><IconButton label={`View statement ${v.id}`} onClick={() => show(v)}><Eye size={16}/></IconButton>{v.status === 'Draft' && <IconButton label={`Edit ${v.id}`} onClick={() => open(<SettlementForm ctx={ctx} record={v}/>)}><Pencil size={15}/></IconButton>}{(v.status === 'Draft' || v.status === 'Pending approval') && <Button variant="compact" onClick={() => ask(v.status === 'Draft' ? 'Submit for approval' : 'Approve illustrative settlement', () => act(d => D.advanceSettlement(d, v.id), 'Settlement updated'))}>{v.status === 'Draft' ? 'Submit' : 'Approve'}</Button>}{v.status === 'Approved' && D.amounts(s, v).outstanding > 0 && <Button variant="compact" onClick={() => pay(v)}>Pay demo</Button>}{v.status !== 'Cancelled' && !v.payments.length && <IconButton label={`Cancel ${v.id}`} onClick={() => ask('Cancel settlement', () => act(d => D.cancelSettlement(d, v.id), 'Settlement cancelled'))}><RotateCcw size={15}/></IconButton>}</>}/></>;
}
function Overview(ctx: Context) {
  const {s, open, close} = ctx;
  const [range, setRange] = useState('6');
  const latest = s.farmers.filter(f=>f.status==='Active'||f.status==='Approved').map(f=>D.latestVisit(s,f.id)).filter(Boolean);
  const followUps = latest.filter(v=>v.next&&v.readiness!=='Collection completed').sort((a,b)=>a.next.localeCompare(b.next));
  const ready = latest.filter(v=>v.readiness==='Ready for collection'||v.readiness==='Collection scheduled').sort((a,b)=>(a.expected||'9999').localeCompare(b.expected||'9999'));
  const pending = s.settlements.filter(v=>v.status!=='Cancelled'&&D.amounts(s,v).outstanding>0);
  const approved = pending.filter(v=>v.status==='Approved');
  const overdue = followUps.filter(v=>v.next<D.today()).length;
  const attention = latest.filter(v=>v.readiness==='Requires attention').length;
  const awaiting = pending.filter(v=>v.status==='Pending approval').length;
  const low = s.items.filter(i=>i.active).flatMap(item=>D.locations.filter(location=>D.balance(s,item.id,location)<item.minimum).map(location=>({item,location,available:D.balance(s,item.id,location)})));
  const distributed = s.distributions.filter(d=>d.status==='Confirmed').reduce((a,d)=>a+d.lines.filter(l=>s.items.find(i=>i.id===l.itemId)?.category==='Chicks').reduce((b,l)=>b+l.quantity,0),0);
  const received = s.collections.filter(c=>c.status==='Received').sort((a,b)=>b.date.localeCompare(a.date));
  const months = Array.from({length:Number(range)},(_,i)=>{
    const date=new Date(); date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth()-Number(range)+1+i);
    const key=date.toISOString().slice(0,7);
    return {key,label:date.toLocaleDateString('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}),distributed:s.distributions.filter(d=>d.status==='Confirmed'&&d.date.startsWith(key)).reduce((a,d)=>a+d.lines.filter(l=>s.items.find(x=>x.id===l.itemId)?.category==='Chicks').reduce((b,l)=>b+l.quantity,0),0),collected:received.filter(c=>c.date.startsWith(key)).reduce((a,c)=>a+c.accepted,0)};
  });
  const farmerCell=(id:string)=><button className="record-link" onClick={()=>{const farmer=s.farmers.find(f=>f.id===id);if(farmer)open(<FarmerProfile s={s} farmer={farmer} close={close}/>);}}>{D.farmerName(s,id)}</button>;
  return <>
    <div className="work-toolbar" aria-label="Operational shortcuts"><Link className="button" to="/farmers">Register farmer</Link><Link className="button secondary" to="/distribution">Distribute resources</Link><Link className="button secondary" to="/monitoring">Record field visit</Link><Link className="button secondary" to="/collection">Receive chickens</Link></div>
    <dl className="operational-totals" aria-label="Operational totals">
      <div><dt>Registered farmers</dt><dd>{D.num(s.farmers.length)}</dd><small>{s.farmers.filter(f=>f.status==='Active').length} active</small></div>
      <div><dt>Chicks distributed</dt><dd>{D.num(distributed)}</dd><small>Confirmed issues</small></div>
      <div><dt>Accepted collections</dt><dd>{D.num(received.reduce((a,c)=>a+c.accepted,0))}</dd><small>Birds received</small></div>
      <div><dt>Available mature birds</dt><dd>{D.num(D.balance(s,'ITM-BIRDS'))}</dd><small>All stores</small></div>
      <div><dt>Approved outstanding</dt><dd className="amount-total">{D.money(approved.reduce((a,v)=>a+D.amounts(s,v).outstanding,0))}</dd><small>Illustrative settlements</small></div>
    </dl>
    <div className="attention-line"><strong>{overdue+attention+awaiting+low.length?'Requires attention':'Operations status'}</strong>{overdue>0&&<Link to="/monitoring">{overdue} overdue follow-up{overdue===1?'':'s'}</Link>}{attention>0&&<Link to="/monitoring">{attention} farmer{attention===1?'':'s'} flagged</Link>}{awaiting>0&&<Link to="/settlements">{awaiting} awaiting approval</Link>}{low.length>0&&<Link to="/inventory">{low.length} stock alert{low.length===1?'':'s'}</Link>}{overdue+attention+awaiting+low.length===0&&<span>No outstanding alerts.</span>}</div>
    <div className="work-grid">
      <section className="panel work-panel"><header className="work-panel-heading"><h2>Farmer follow-ups <span className="count">{followUps.length}</span></h2><Link to="/monitoring">View visits</Link></header><div className="table-scroll"><table className="work-table"><thead><tr><th>Farmer</th><th>Field officer</th><th>Visit date</th><th>Status</th></tr></thead><tbody>{followUps.slice(0,5).map(v=><tr key={v.id}><td>{farmerCell(v.farmerId)}</td><td>{v.officer}</td><td className="date-cell">{v.next}</td><td><Badge>{v.next<D.today()?'Overdue':'Scheduled'}</Badge></td></tr>)}{!followUps.length&&<tr><td colSpan={4} className="table-empty">No follow-ups scheduled.</td></tr>}</tbody></table></div></section>
      <section className="panel work-panel"><header className="work-panel-heading"><h2>Expected collections <span className="count">{ready.length}</span></h2><Link to="/collection">View collections</Link></header><div className="table-scroll"><table className="work-table"><thead><tr><th>Farmer</th><th>Expected date</th><th className="numeric">Est. birds</th><th>Readiness</th></tr></thead><tbody>{ready.slice(0,5).map(v=><tr key={v.id}><td>{farmerCell(v.farmerId)}</td><td className="date-cell">{v.expected||'Unscheduled'}</td><td className="numeric">{D.num(v.population)}</td><td><Badge>{v.readiness}</Badge></td></tr>)}{!ready.length&&<tr><td colSpan={4} className="table-empty">No farmers marked ready for collection.</td></tr>}</tbody></table></div></section>
    </div>
    <section className="panel work-panel"><header className="work-panel-heading"><div><h2>Outstanding farmer settlements</h2><p>Illustrative ETB values. Pricing and deductions require client approval.</p></div><Link to="/settlements">View settlements</Link></header><div className="table-scroll"><table className="work-table settlement-table"><thead><tr><th>Reference</th><th>Farmer</th><th>Collection</th><th className="numeric">Net payable</th><th className="numeric">Outstanding</th><th>Status</th></tr></thead><tbody>{pending.slice(0,5).map(v=><tr key={v.id}><td><Link className="record-link" to="/settlements">{v.id}</Link></td><td>{farmerCell(v.farmerId)}</td><td>{v.collectionId}</td><td className="numeric">{D.money(D.amounts(s,v).net)}</td><td className="numeric">{D.money(D.amounts(s,v).outstanding)}</td><td><Badge>{D.settlementStatus(s,v)}</Badge></td></tr>)}{!pending.length&&<tr><td colSpan={6} className="table-empty">No outstanding settlements.</td></tr>}</tbody></table></div>{pending.length>5&&<div className="work-panel-footer">Showing 5 of {pending.length}. <Link to="/settlements">Open full register</Link></div>}</section>
    <div className="work-grid">
      <section className="panel work-panel"><header className="work-panel-heading"><h2>Stock alerts <span className="count">{low.length}</span></h2><Link to="/inventory">View stock</Link></header><div className="table-scroll"><table className="work-table"><thead><tr><th>Item / store</th><th className="numeric">Available</th><th className="numeric">Minimum</th></tr></thead><tbody>{low.slice(0,5).map(x=><tr key={x.item.id+x.location}><td>{x.item.name}<small>{x.location}</small></td><td className="numeric text-red">{D.num(x.available)} {x.item.unit}</td><td className="numeric">{D.num(x.item.minimum)} {x.item.unit}</td></tr>)}{!low.length&&<tr><td colSpan={3} className="table-empty">No items below their store minimum.</td></tr>}</tbody></table></div></section>
      <section className="panel work-panel"><header className="work-panel-heading"><h2>Recent collections</h2><Link to="/collection">View receipts</Link></header><div className="table-scroll"><table className="work-table"><thead><tr><th>Reference / farmer</th><th>Received</th><th className="numeric">Accepted</th><th className="numeric">Weight</th></tr></thead><tbody>{received.slice(0,5).map(c=><tr key={c.id}><td><Link className="record-link" to="/collection">{c.id}</Link><small>{D.farmerName(s,c.farmerId)}</small></td><td className="date-cell">{c.date}</td><td className="numeric">{D.num(c.accepted)}</td><td className="numeric">{D.num(c.weight)} kg</td></tr>)}{!received.length&&<tr><td colSpan={4} className="table-empty">No collections received.</td></tr>}</tbody></table></div></section>
    </div>
    <details className="panel summary-details"><summary>Monthly totals and farmer locations</summary><div className="work-grid"><section><div className="work-panel-heading"><h2>Monthly activity</h2><select aria-label="Activity date range" value={range} onChange={e=>setRange(e.target.value)}>{['3','6','12'].map(n=><option key={n} value={n}>Last {n} months</option>)}</select></div><div className="table-scroll"><table className="work-table"><thead><tr><th>Month</th><th className="numeric">Chicks issued</th><th className="numeric">Birds accepted</th></tr></thead><tbody>{months.map(m=><tr key={m.key}><td>{m.label}</td><td className="numeric">{D.num(m.distributed)}</td><td className="numeric">{D.num(m.collected)}</td></tr>)}</tbody></table></div></section><section><div className="work-panel-heading"><h2>Farmer locations</h2></div><table className="work-table"><thead><tr><th>Woreda</th><th className="numeric">Farmers</th></tr></thead><tbody>{[...new Set(s.farmers.map(f=>f.woreda))].map(w=><tr key={w}><td>{w}</td><td className="numeric">{s.farmers.filter(f=>f.woreda===w).length}</td></tr>)}</tbody></table></section></div></details>
    <details className="panel summary-details"><summary>Recent activity log</summary><div className="table-scroll"><table className="work-table activity-table"><thead><tr><th>Recorded</th><th>Action</th><th>Reference</th></tr></thead><tbody>{s.activities.slice(0,10).map(a=><tr key={a.id}><td>{new Date(a.date).toLocaleString('en-GB',{dateStyle:'short',timeStyle:'short',timeZone:'Africa/Addis_Ababa'})}</td><td>{a.text}</td><td>{a.reference}</td></tr>)}</tbody></table></div></details>
  </>;
}

function DemoSettings({ ctx, reset, warning }: {
    ctx: Context;
    reset: () => void;
    warning: string;
}) { return <div className="settings-grid"><section className="panel settings-panel"><h2>Demonstration environment</h2><p>This frontend demonstration uses fictional records. Each browser has its own data. There is no login, shared database, or real payment processing.</p><DetailGrid rows={[["Currency", "Ethiopian Birr (ETB)"], ["Timezone", "Africa/Addis_Ababa"], ["Schema version", ctx.s.version], ["Sample farmers", 18], ["Field officers", D.officers.join(', ')], ["Stores", D.locations.join(', ')]]}/><h3>Unconfirmed business rules</h3><p>Resource ownership, financing, purchase prices, deductions, and settlement terms require client confirmation. Distributing resources never automatically creates debt. Differences between issued and collected birds are not automatically recorded as mortality.</p></section><section className="panel settings-panel"><h2>Reset sample data</h2><p>Replace the data in this browser with the original fictional demonstration. All records you added in this browser will be removed.</p>{warning && <p className="error">{warning}</p>}<Button variant="danger" onClick={() => ctx.ask('Reset all demo data', reset, 'This permanently replaces this browser’s demonstration records with the original sample.')}><RotateCcw size={16}/> Reset demonstration</Button></section></div>; }
export default function App() { const [loaded] = useState(D.dataService.load); const [s, setState] = useState(loaded.state); const [warning, setWarning] = useState(loaded.warning); const [modal, setModal] = useState<ReactNode>(null); const [toast, setToast] = useState(''); const [mobile, setMobile] = useState(false); const [collapsed, setCollapsed] = useState(false); const location = useLocation(); const close = () => setModal(null); function act(fn: (draft: State) => void, message = 'Record saved') { const next = D.transact(s, fn); if (!warning) {
    try {
        D.dataService.save(next);
    }
    catch {
        throw Error('Browser storage is unavailable or full. Free some space or use another browser before saving.');
    }
} setState(next); setToast(warning ? 'Saved for this temporary session only' : message); } function ask(title: string, fn: () => void, body = 'Confirm this change to the demonstration record.') { setModal(<Confirm title={title} body={body} onClose={close} run={fn}/>); } const ctx: Context = { s, act, ask, open: setModal, close }; useEffect(() => { setMobile(false); window.scrollTo(0, 0); }, [location.pathname]); useEffect(() => { if (toast) {
    const t = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(t);
} }, [toast]); const text = pageText[location.pathname] || pageText['/']; return <div className={`app ${collapsed ? 'collapsed' : ''}`}><a className="skip-link" href="#main">Skip to content</a>{mobile && <div className="sidebar-shade" onClick={() => setMobile(false)}/>}<aside className={`sidebar ${mobile ? 'mobile-open' : ''}`}><Link className="brand" to="/"><div className="brand-symbol"><img src="/Beki-Farm/logo-web.png" alt="Beki Farm logo"/></div><div className="brand-copy"><strong>BEKI FARM</strong><span>Poultry operations</span></div></Link><div className="workspace-label">WORKSPACE</div><nav aria-label="Primary navigation">{navigation.map(n => <NavLink key={n.path} to={n.path} end={n.path === '/'} title={n.label}><n.icon size={19}/><span>{n.label}</span></NavLink>)}</nav><div className="sidebar-bottom"><NavLink to="/settings"><Settings size={18}/><span>Settings</span></NavLink><button className="collapse-button" onClick={() => setCollapsed(!collapsed)}><ChevronLeft size={17}/><span>Collapse sidebar</span></button><div className="sidebar-foot">Beki Farm ERP <small>Demo</small></div></div></aside><div className="main-shell"><header className="topbar"><div><IconButton label="Toggle navigation" onClick={() => setMobile(!mobile)}><Menu size={20}/></IconButton><span className="breadcrumb">Workspace <ChevronRight size={13}/> <strong>{navigation.find(n => n.path === location.pathname)?.label || 'Settings'}</strong></span></div><div className="header-right"><span className="demo-indicator">Demonstration</span><span className="header-divider"/><div className="user-info"><strong>Beki Farm Team</strong><small>Employee workspace</small></div></div></header><main id="main"><div className="page-heading"><div><h1>{text[0]}</h1><p>{text[1]}</p></div><div className="date-label"><CalendarDays size={16}/>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Addis_Ababa' })}</div></div>{warning && <div className="error" role="alert">{warning}</div>}<Routes><Route path="/" element={<Overview {...ctx}/>}/><Route path="/farmers" element={<Farmers {...ctx}/>}/><Route path="/distribution" element={<Distributions {...ctx}/>}/><Route path="/monitoring" element={<Monitoring {...ctx}/>}/><Route path="/collection" element={<Collections {...ctx}/>}/><Route path="/inventory" element={<Inventory {...ctx}/>}/><Route path="/settlements" element={<Settlements {...ctx}/>}/><Route path="/settings" element={<DemoSettings ctx={ctx} warning={warning} reset={() => { try {
    setState(D.dataService.reset());
    setWarning('');
    setToast('Original demonstration restored');
}
catch {
    throw Error('Browser storage is unavailable; reset could not be saved.');
} }}/>}/><Route path="*" element={<div className="empty"><h2>Page not found</h2><Link to="/">Return to overview</Link></div>}/></Routes><footer className="page-footer"><span>Beki Farm | Poultry Outgrower Management</span><span>Fictional demonstration data</span></footer></main></div>{modal}{toast && <div className="toast" role="status"><CheckCircle2 size={19}/>{toast}<IconButton label="Dismiss notification" onClick={() => setToast('')}><X size={15}/></IconButton></div>}</div>; }
function Confirm({ title, body, onClose, run }: {
    title: string;
    body: string;
    onClose: () => void;
    run: () => void;
}) { const [error, setError] = useState(''); return <Modal title={title} onClose={onClose}><div className="confirm-body"><p>{body}</p>{error && <p className="error" role="alert">{error}</p>}</div><div className="form-footer"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { try {
    run();
    onClose();
}
catch (e) {
    setError(errorText(e));
} }}>Confirm</Button></div></Modal>; }

