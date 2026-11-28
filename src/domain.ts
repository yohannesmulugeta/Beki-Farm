import { z } from 'zod';
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Addis_Ababa' });
export const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
export const locations = ['Bishoftu Central Store', 'Mojo Field Store', 'Adama Receiving Center'];
export const officers = ['Hana Bekele', 'Dawit Tesfaye', 'Meron Alemu', 'Abel Tadesse'];
export type FarmerStatus = 'Pending verification' | 'Approved' | 'Active' | 'Inactive';
export interface FarmerAgreement {
    reference: string;
    start: string;
    end: string;
}
export interface TrainingRecord {
    status: 'Not started' | 'Scheduled' | 'Completed';
    date: string;
}
export interface Farmer {
    id: string;
    name: string;
    phone: string;
    idType: string;
    idReference: string;
    region: string;
    zone: string;
    woreda: string;
    kebele: string;
    address: string;
    capacity: number;
    license: string;
    tin: string;
    date: string;
    officer: string;
    training: TrainingRecord;
    agreement: FarmerAgreement;
    status: FarmerStatus;
    notes: string;
}
export interface InventoryItem {
    id: string;
    name: string;
    category: string;
    unit: string;
    minimum: number;
    active: boolean;
}
export interface StockMovement {
    id: string;
    date: string;
    itemId: string;
    location: string;
    quantity: number;
    source: string;
    type: string;
    note: string;
}
export interface DistributionLine {
    itemId: string;
    quantity: number;
}
export interface Distribution {
    id: string;
    farmerId: string;
    date: string;
    location: string;
    batch: string;
    purpose: string;
    expected: string;
    employee: string;
    notes: string;
    lines: DistributionLine[];
    status: 'Draft' | 'Confirmed' | 'Cancelled';
}
export interface FarmerCycle {
    id: string;
    farmerId: string;
    distributionId: string;
    expected: string;
}
export interface MonitoringVisit {
    id: string;
    farmerId: string;
    cycleId: string;
    date: string;
    officer: string;
    population: number;
    condition: string;
    issues: string;
    observations: string;
    recommendations: string;
    expected: string;
    next: string;
    readiness: string;
}
export interface ChickenCollection {
    id: string;
    farmerId: string;
    cycleId: string;
    date: string;
    location: string;
    delivered: number;
    accepted: number;
    rejected: number;
    weight: number;
    reason: string;
    quality: string;
    employee: string;
    notes: string;
    status: 'Draft' | 'Received' | 'Cancelled';
}
export interface SettlementPayment {
    id: string;
    date: string;
    amount: number;
    reference: string;
}
export interface FarmerSettlement {
    id: string;
    farmerId: string;
    collectionId: string;
    date: string;
    basis: 'per chicken' | 'per kilogram';
    price: number;
    deduction: number;
    description: string;
    notes: string;
    status: 'Draft' | 'Pending approval' | 'Approved' | 'Cancelled';
    payments: SettlementPayment[];
}
export interface ActivityLog {
    id: string;
    date: string;
    text: string;
    reference: string;
}
export interface State {
    version: 1;
    farmers: Farmer[];
    items: InventoryItem[];
    movements: StockMovement[];
    distributions: Distribution[];
    cycles: FarmerCycle[];
    visits: MonitoringVisit[];
    collections: ChickenCollection[];
    settlements: FarmerSettlement[];
    activities: ActivityLog[];
}
export const emptyState = (): State => ({ version: 1, farmers: [], items: [], movements: [], distributions: [], cycles: [], visits: [], collections: [], settlements: [], activities: [] });
export const money = (n: number) => new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 2 }).format(n);
export const num = (n: number) => new Intl.NumberFormat('en-ET', { maximumFractionDigits: 2 }).format(n);
export const balance = (s: State, itemId: string, location?: string) => Math.round(s.movements.filter(m => m.itemId === itemId && (!location || m.location === location)).reduce((a, m) => a + m.quantity, 0) * 1000) / 1000;
export const latestVisit = (s: State, farmerId: string) => s.visits.filter(v => v.farmerId === farmerId).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))[0];
export const farmerName = (s: State, id: string) => s.farmers.find(f => f.id === id)?.name || id;
export function amounts(s: State, v: FarmerSettlement) { const c = s.collections.find(c => c.id === v.collectionId); const gross = Math.round((v.basis === 'per chicken' ? c?.accepted || 0 : c?.weight || 0) * v.price * 100) / 100; const net = Math.round((gross - v.deduction) * 100) / 100; const paid = Math.round(v.payments.reduce((a, p) => a + p.amount, 0) * 100) / 100; return { gross, net, paid, outstanding: Math.round((net - paid) * 100) / 100 }; }
export function settlementStatus(s: State, v: FarmerSettlement) { if (v.status !== 'Approved')
    return v.status; const a = amounts(s, v); return a.outstanding === 0 ? 'Paid' : a.paid > 0 ? 'Partially paid' : 'Approved'; }
const positive = z.number().finite().positive();
const nonnegative = z.number().finite().nonnegative();
const integer = positive.int();
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a valid date').refine(v => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v, 'Use a valid date');
export const farmerSchema = z.object({ id: z.string().min(1), name: z.string().trim().min(3), phone: z.string().min(5), idType: z.string(), idReference: z.string(), region: z.string().min(1), zone: z.string().min(1), woreda: z.string().min(1), kebele: z.string(), address: z.string(), capacity: integer, license: z.string(), tin: z.string(), date: dateSchema, officer: z.enum(officers as [
        string,
        ...string[]
    ]), training: z.object({ status: z.enum(['Not started', 'Scheduled', 'Completed']), date: z.string() }), agreement: z.object({ reference: z.string(), start: z.string(), end: z.string() }), status: z.enum(['Pending verification', 'Approved', 'Active', 'Inactive']), notes: z.string() });
const distributionSchema = z.object({ id: z.string(), farmerId: z.string(), date: dateSchema, location: z.enum(locations as [
        string,
        ...string[]
    ]), batch: z.string().min(1), purpose: z.string().min(1), expected: z.string(), employee: z.string().min(1), notes: z.string(), status: z.enum(['Draft', 'Confirmed', 'Cancelled']), lines: z.array(z.object({ itemId: z.string(), quantity: positive })).min(1) });
const collectionSchema = z.object({ id: z.string(), farmerId: z.string(), cycleId: z.string().min(1), date: dateSchema, location: z.enum(locations as [
        string,
        ...string[]
    ]), delivered: integer, accepted: nonnegative.int(), rejected: nonnegative.int(), weight: nonnegative, reason: z.string(), quality: z.string(), employee: z.string().min(1), notes: z.string(), status: z.enum(['Draft', 'Received', 'Cancelled']) });
function check(condition: unknown, message: string): asserts condition { if (!condition)
    throw Error(message); }
function log(s: State, text: string, reference: string) { s.activities.unshift({ id: uid('ACT'), date: new Date().toISOString(), text, reference }); }
function movement(s: State, itemId: string, location: string, quantity: number, source: string, type: string, date = today(), note = '') { s.movements.push({ id: uid('MOV'), itemId, location, quantity, source, type, date, note }); }
function requireFarmer(s: State, id: string, operational = false) { const f = s.farmers.find(f => f.id === id); check(f, 'Farmer not found'); if (operational)
    check(f.status === 'Active' || f.status === 'Approved', 'Choose an approved or active farmer'); return f; }
export function saveFarmer(s: State, value: Farmer) { const f = farmerSchema.parse(value) as Farmer; if (f.agreement.start && f.agreement.end)
    check(f.agreement.end >= f.agreement.start, 'Agreement end must follow its start'); const i = s.farmers.findIndex(x => x.id === f.id); if (i < 0)
    s.farmers.push(f);
else
    s.farmers[i] = f; log(s, i < 0 ? 'Farmer registered' : 'Farmer updated', f.id); }
export function saveDistribution(s: State, value: Distribution) { const d = distributionSchema.parse(value) as Distribution; requireFarmer(s, d.farmerId, true); check(d.status === 'Draft', 'Save a draft before confirmation'); const old = s.distributions.find(x => x.id === d.id); check(!old || old.status === 'Draft', 'Posted records cannot be edited'); for (const l of d.lines) {
    const item = s.items.find(i => i.id === l.itemId && i.active);
    check(item, 'Choose an active inventory item');
    if (item.unit === 'birds' || item.unit === 'pieces')
        check(Number.isInteger(l.quantity), 'Birds and pieces must be whole numbers');
} check(new Set(d.lines.map(l => l.itemId)).size === d.lines.length, 'Combine duplicate items into one line'); if (old)
    Object.assign(old, d);
else
    s.distributions.push(d); log(s, 'Distribution draft saved', d.id); }
export function confirmDistribution(s: State, id: string) { const d = s.distributions.find(d => d.id === id); check(d && d.status === 'Draft', 'Only a draft can be confirmed'); requireFarmer(s, d.farmerId, true); for (const l of d.lines)
    check(balance(s, l.itemId, d.location) >= l.quantity, 'Insufficient stock at this location'); d.status = 'Confirmed'; for (const l of d.lines)
    movement(s, l.itemId, d.location, -l.quantity, d.id, 'Farmer distribution', d.date); if (d.lines.some(l => s.items.find(i => i.id === l.itemId)?.category === 'Chicks'))
    s.cycles.push({ id: `CYC-${d.id}`, farmerId: d.farmerId, distributionId: d.id, expected: d.expected }); log(s, 'Distribution confirmed; stock issued', id); }
export function cancelDistribution(s: State, id: string) { const d = s.distributions.find(d => d.id === id); check(d && d.status !== 'Cancelled', 'Already cancelled or missing'); const cycles = s.cycles.filter(c => c.distributionId === id); check(!s.collections.some(c => c.status !== 'Cancelled' && cycles.some(x => x.id === c.cycleId)) && !s.visits.some(v => cycles.some(c => c.id === v.cycleId)), 'This cycle has visits or collections. Keep its source distribution.'); if (d.status === 'Confirmed')
    for (const l of d.lines)
        movement(s, l.itemId, d.location, l.quantity, id, 'Transaction reversal', today(), 'Distribution cancelled'); d.status = 'Cancelled'; s.cycles = s.cycles.filter(c => c.distributionId !== id); log(s, 'Distribution cancelled', id); }
export function saveVisit(s: State, v: MonitoringVisit) { requireFarmer(s, v.farmerId, true); dateSchema.parse(v.date); nonnegative.int().parse(v.population); check(officers.includes(v.officer), 'Choose a field officer'); check(['Growing', 'Requires attention', 'Ready for collection', 'Collection scheduled', 'Collection completed'].includes(v.readiness), 'Choose a readiness status'); if (v.cycleId)
    check(s.cycles.some(c => c.id === v.cycleId && c.farmerId === v.farmerId), 'Cycle must belong to this farmer'); if (v.next)
    dateSchema.parse(v.next); if (v.expected)
    dateSchema.parse(v.expected); const old = s.visits.find(x => x.id === v.id); if (old)
    Object.assign(old, v);
else
    s.visits.push(v); log(s, 'Monitoring visit recorded', v.id); }
export function saveCollection(s: State, value: ChickenCollection) { const c = collectionSchema.parse(value) as ChickenCollection; requireFarmer(s, c.farmerId, true); check(s.cycles.some(x => x.id === c.cycleId && x.farmerId === c.farmerId), 'Choose a cycle belonging to this farmer'); check(c.status === 'Draft', 'Save a draft before receiving'); check(c.accepted + c.rejected === c.delivered, 'Accepted + rejected must equal delivered'); check(c.accepted > 0 ? c.weight > 0 : c.weight === 0, 'Accepted weight must match accepted birds'); check(!c.rejected || c.reason.trim(), 'Give a rejection reason'); const old = s.collections.find(x => x.id === c.id); check(!old || old.status === 'Draft', 'Received records cannot be edited'); if (old)
    Object.assign(old, c);
else
    s.collections.push(c); log(s, 'Collection draft saved', c.id); }
export function receiveCollection(s: State, id: string) { const c = s.collections.find(x => x.id === id); check(c && c.status === 'Draft', 'Only a draft can be received'); requireFarmer(s, c.farmerId, true); c.status = 'Received'; if (c.accepted)
    movement(s, 'ITM-BIRDS', c.location, c.accepted, c.id, 'Chicken collection', c.date); log(s, 'Chickens received; accepted stock added', id); }
export function cancelCollection(s: State, id: string) { const c = s.collections.find(x => x.id === id); check(c && c.status !== 'Cancelled', 'Already cancelled or missing'); check(!s.settlements.some(v => v.collectionId === id && v.status !== 'Cancelled'), 'Cancel the linked settlement first'); if (c.status === 'Received') {
    check(balance(s, 'ITM-BIRDS', c.location) >= c.accepted, 'Cannot reverse birds no longer in stock');
    if (c.accepted)
        movement(s, 'ITM-BIRDS', c.location, -c.accepted, c.id, 'Transaction reversal', today(), 'Collection cancelled');
} c.status = 'Cancelled'; log(s, 'Collection cancelled', id); }
export function saveSettlement(s: State, v: FarmerSettlement) { const c = s.collections.find(c => c.id === v.collectionId); check(c && c.status === 'Received' && c.farmerId === v.farmerId, 'Choose a received collection for this farmer'); check(!s.settlements.some(x => x.id !== v.id && x.collectionId === v.collectionId && x.status !== 'Cancelled'), 'This collection already has a settlement'); check(!s.settlements.some(x => x.id === v.id && x.status !== 'Draft'), 'Only drafts can be edited'); check(v.status === 'Draft' && v.payments.length === 0, 'New or edited settlements must be unpaid drafts'); dateSchema.parse(v.date); positive.parse(v.price); nonnegative.parse(v.deduction); check(v.basis === 'per chicken' || v.basis === 'per kilogram', 'Choose a pricing basis'); check(v.deduction === 0 || v.description.trim(), 'Describe the authorized deduction'); check(amounts(s, v).net >= 0, 'Deductions cannot exceed gross'); const old = s.settlements.find(x => x.id === v.id); if (old)
    Object.assign(old, v);
else
    s.settlements.push(v); log(s, 'Illustrative settlement saved', v.id); }
export function advanceSettlement(s: State, id: string) { const v = s.settlements.find(x => x.id === id); check(v && (v.status === 'Draft' || v.status === 'Pending approval'), 'This settlement cannot advance'); v.status = v.status === 'Draft' ? 'Pending approval' : 'Approved'; log(s, `Settlement ${v.status.toLowerCase()}`, id); }
export function paySettlement(s: State, id: string, p: SettlementPayment) { const v = s.settlements.find(x => x.id === id); check(v && v.status === 'Approved', 'Approve the settlement before payment'); positive.multipleOf(0.01).parse(p.amount); dateSchema.parse(p.date); check(p.reference.trim(), 'Enter a simulated payment reference'); check(!v.payments.some(x => x.reference === p.reference), 'Duplicate payment reference'); check(p.amount <= amounts(s, v).outstanding, 'Payment exceeds outstanding balance'); v.payments.push(p); log(s, 'Simulated payment recorded', id); }
export function cancelSettlement(s: State, id: string) { const v = s.settlements.find(x => x.id === id); check(v && v.status !== 'Cancelled', 'Already cancelled or missing'); check(v.payments.length === 0, 'Paid settlements are retained for audit; no payment reversal policy is defined'); v.status = 'Cancelled'; log(s, 'Settlement cancelled', id); }
export function addStock(s: State, itemId: string, location: string, quantity: number, type: string, note: string, date = today()) { const item = s.items.find(i => i.id === itemId && i.active); check(item, 'Choose an active item'); check(locations.includes(location), 'Choose a store'); check(Number.isFinite(quantity) && quantity !== 0, 'Quantity cannot be zero'); if (item.unit === 'birds' || item.unit === 'pieces')
    check(Number.isInteger(quantity), 'Use whole numbers for birds and pieces'); check(['Stock receipt', 'Authorized stock adjustment', 'Damaged or expired stock adjustment'].includes(type), 'Choose a movement type'); check(type !== 'Stock receipt' || quantity > 0, 'Receipts must increase stock'); check(type !== 'Damaged or expired stock adjustment' || quantity < 0, 'Damaged stock must reduce stock'); check(balance(s, itemId, location) + quantity >= 0, 'Adjustment would make stock negative'); check(note.trim(), 'Enter an adjustment or receipt reference'); dateSchema.parse(date); const ref = uid('STK'); movement(s, itemId, location, quantity, ref, type, date, note); log(s, 'Inventory movement recorded', ref); }
export function saveItem(s: State, item: InventoryItem) { check(item.name.trim().length >= 3, 'Enter an item name'); check(['Chicks', 'Feed', 'Medicine', 'Vaccines', 'Equipment', 'Mature chickens'].includes(item.category), 'Choose an inventory category'); check(['birds', 'kg', 'doses', 'pieces', 'litres'].includes(item.unit), 'Choose a unit'); nonnegative.parse(item.minimum); const old = s.items.find(x => x.id === item.id); if (old) {
    check(old.unit === item.unit || !s.movements.some(m => m.itemId === item.id), 'Units cannot change after stock movements');
    Object.assign(old, item);
}
else
    s.items.push(item); log(s, 'Inventory item saved', item.id); }
export function transact(s: State, fn: (draft: State) => void): State { const draft = structuredClone(s); fn(draft); for (const item of draft.items)
    for (const location of locations)
        check(balance(draft, item.id, location) >= 0, 'Transaction would create negative stock'); return draft; }
export function seed(): State { const s = emptyState(); s.items = [['ITM-CHICKS', 'Day-old chicks', 'Chicks', 'birds', 1000], ['ITM-STARTER', 'Starter feed', 'Feed', 'kg', 1500], ['ITM-GROWER', 'Grower feed', 'Feed', 'kg', 1200], ['ITM-FINISHER', 'Finisher feed', 'Feed', 'kg', 800], ['ITM-VITAMIN', 'Vitamin supplement', 'Medicine', 'litres', 20], ['ITM-VACCINE', 'Vaccine doses', 'Vaccines', 'doses', 500], ['ITM-FEEDER', 'Poultry feeder', 'Equipment', 'pieces', 30], ['ITM-DRINKER', 'Poultry drinker', 'Equipment', 'pieces', 30], ['ITM-DISINFECT', 'Disinfectant', 'Medicine', 'litres', 25], ['ITM-BIRDS', 'Mature chickens', 'Mature chickens', 'birds', 100]].map(([id, name, category, unit, minimum]) => ({ id: String(id), name: String(name), category: String(category), unit: String(unit), minimum: Number(minimum), active: true })); for (const item of s.items)
    if (item.id !== 'ITM-BIRDS')
        for (const location of locations)
            movement(s, item.id, location, item.category === 'Chicks' ? 6000 : item.category === 'Feed' ? 6500 : item.unit === 'doses' ? 1500 : item.unit === 'pieces' ? 80 : 40, 'OPENING', 'Opening stock', '2026-06-01'); const names = ['Almaz Kebede', 'Tesfaye Bekele', 'Mulu Alemu', 'Dawit Abebe', 'Hirut Tadesse', 'Girma Hailu', 'Meseret Assefa', 'Bekele Tola', 'Tigist Worku', 'Abebe Girma', 'Marta Getachew', 'Solomon Desta', 'Eden Tesfaye', 'Kebede Mamo', 'Rahel Teshome', 'Aster Bekele', 'Yonas Mekonnen', 'Selam Fikru']; const towns = ['Bishoftu', 'Mojo', 'Adama']; for (let i = 0; i < 18; i++) {
    const f: Farmer = { id: `FRM-${String(i + 1).padStart(3, '0')}`, name: names[i], phone: `DEMO-${String(i + 1).padStart(4, '0')}`, idType: 'Demo ID', idReference: `FICTIONAL-ID-${i + 1}`, region: 'Oromia', zone: 'East Shewa', woreda: towns[i % 3], kebele: `${String(i % 5 + 1).padStart(2, '0')}`, address: `Illustrative ${towns[i % 3]} farm`, capacity: 600 + i % 4 * 100, license: `DEMO-LIC-${i + 1}`, tin: `DEMO-TIN-${i + 1}`, date: '2026-06-10', officer: officers[i % 4], training: { status: i < 15 ? 'Completed' : 'Scheduled', date: i < 15 ? '2026-06-20' : '' }, agreement: { reference: `DEMO-AGR-${i + 1}`, start: '2026-07-01', end: '2027-06-30' }, status: i < 15 ? 'Active' : i === 15 ? 'Approved' : 'Pending verification', notes: i === 0 ? 'Featured presentation farmer. All identity and financial details are fictional.' : 'Fictional demonstration farmer' };
    saveFarmer(s, f);
} for (let i = 0; i < 15; i++) {
    const d: Distribution = { id: `DST-${String(i + 1).padStart(3, '0')}`, farmerId: s.farmers[i].id, date: `2026-${String(7 + i % 4).padStart(2, '0')}-05`, location: locations[i % 3], batch: `BATCH-DEMO-${i + 1}`, purpose: 'Illustrative outgrower cycle', expected: i < 10 ? '2026-11-15' : '2026-12-15', employee: officers[i % 4], notes: 'Resource categories are illustrative.', lines: [{ itemId: 'ITM-CHICKS', quantity: 500 }, { itemId: 'ITM-STARTER', quantity: 600 }], status: 'Draft' };
    saveDistribution(s, d);
    confirmDistribution(s, d.id);
} for (let i = 0; i < 20; i++) {
    const farmer = s.farmers[i % 15];
    saveVisit(s, { id: `VIS-${String(i + 1).padStart(3, '0')}`, farmerId: farmer.id, cycleId: s.cycles[i % 15].id, date: i < 15 ? '2026-11-10' : '2026-11-20', officer: farmer.officer, population: 480, condition: i % 6 === 0 ? 'Follow-up required' : 'Good', issues: i % 6 === 0 ? 'Review ventilation' : 'None observed', observations: 'Illustrative field observation', recommendations: 'Continue scheduled visits and clean water access', expected: i % 15 < 10 ? '2026-11-15' : '2026-12-15', next: i % 3 === 0 ? '2026-11-25' : '2026-12-03', readiness: i % 15 < 10 ? 'Collection completed' : i % 15 === 12 ? 'Requires attention' : 'Ready for collection' });
} for (let i = 0; i < 10; i++) {
    const c: ChickenCollection = { id: `COL-${String(i + 1).padStart(3, '0')}`, farmerId: s.farmers[i].id, cycleId: s.cycles[i].id, date: `2026-11-${String(15 + i).padStart(2, '0')}`, location: locations[i % 3], delivered: 470, accepted: i === 0 ? 460 : 465, rejected: i === 0 ? 10 : 5, weight: i === 0 ? 920 : 930, reason: 'Illustrative quality rejection', quality: 'Accepted birds passed the demo receiving check', employee: officers[i % 4], notes: 'Difference from distributed birds is not classified as mortality.', status: 'Draft' };
    saveCollection(s, c);
    receiveCollection(s, c.id);
    if (i < 6) {
        const v: FarmerSettlement = { id: `SET-${String(i + 1).padStart(3, '0')}`, farmerId: c.farmerId, collectionId: c.id, date: c.date, basis: i % 2 ? 'per kilogram' : 'per chicken', price: i % 2 ? 180 : 350, deduction: i === 0 ? 500 : 0, description: i === 0 ? 'Illustrative authorized transport deduction' : '', notes: 'Illustrative only; policy subject to client approval.', status: 'Draft', payments: [] };
        saveSettlement(s, v);
        if (i !== 5)
            advanceSettlement(s, v.id);
        if (i < 4)
            advanceSettlement(s, v.id);
        if (i < 3) {
            const total = amounts(s, v).net;
            paySettlement(s, v.id, { id: uid('PAY'), date: c.date, amount: i === 2 ? total / 2 : total, reference: `SIMULATED-${i + 1}` });
        }
    }
} s.activities = s.activities.slice(0, 35); return s; }
const stateSchema = z.object({ version: z.literal(1), farmers: z.array(farmerSchema), items: z.array(z.object({ id: z.string(), name: z.string(), category: z.string(), unit: z.string(), minimum: nonnegative, active: z.boolean() })), movements: z.array(z.object({ id: z.string(), date: dateSchema, itemId: z.string(), location: z.string(), quantity: z.number().finite(), source: z.string(), type: z.string(), note: z.string() })), distributions: z.array(distributionSchema), cycles: z.array(z.object({ id: z.string(), farmerId: z.string(), distributionId: z.string(), expected: z.string() })), visits: z.array(z.object({ id: z.string(), farmerId: z.string(), cycleId: z.string(), date: dateSchema, officer: z.string(), population: nonnegative, condition: z.string(), issues: z.string(), observations: z.string(), recommendations: z.string(), expected: z.string(), next: z.string(), readiness: z.string() })), collections: z.array(collectionSchema), settlements: z.array(z.object({ id: z.string(), farmerId: z.string(), collectionId: z.string(), date: dateSchema, basis: z.enum(['per chicken', 'per kilogram']), price: positive, deduction: nonnegative, description: z.string(), notes: z.string(), status: z.enum(['Draft', 'Pending approval', 'Approved', 'Cancelled']), payments: z.array(z.object({ id: z.string(), date: dateSchema, amount: positive, reference: z.string() })) })), activities: z.array(z.object({ id: z.string(), date: z.string(), text: z.string(), reference: z.string() })) });
export const STORAGE_KEY = 'beki-farm-demo-v1';
export const dataService = { load(): {
        state: State;
        warning: string;
    } { try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return { state: seed(), warning: '' };
        const parsed = stateSchema.parse(JSON.parse(raw)) as State;
        const state = transact(parsed, () => { });
        return { state, warning: '' };
    }
    catch {
        return { state: seed(), warning: 'Saved demo data could not be read. A temporary sample session is open; your original data will stay untouched until you explicitly reset it in Settings.' };
    } }, save(state: State) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }, reset() { const state = seed(); localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return state; } };
