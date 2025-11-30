'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import styles from './travel.module.css';
import { Plane, Shield, MapPin, Phone } from 'lucide-react';
import { patientNavLinks } from '@/lib/patientNav';

interface TravelPlan {
    id: string;
    caseId: string;
    visaStatus: string;
    visaNotes?: string | null;
    visaChecklist: Array<{ id: string; label: string; status: string; required?: boolean }>;
    travelDocuments: Array<{ id: string; title: string; status: string; description?: string }>;
    flightStatus: string;
    flightDetails?: string | null;
    hotelStatus: string;
    hotelDetails?: string | null;
    airportPickupStatus: string;
    airportPickupDetails?: string | null;
    emergencyContacts: Array<{ name: string; phone: string; type?: string }>;
    insuranceOptions: Array<{ provider: string; plan: string; coverage: string; premium: string; notes?: string }>;
    itinerary: Array<{ day: string; items: string[] }>;
    localGuideInfo: {
        city?: string;
        highlights?: string[];
        safetyTips?: string[];
        culturalTips?: string[];
    };
    currencyPreference: string;
    currencyNotes?: string | null;
    requests: Array<{ id: string; type: string; details?: string; status: string; createdAt: string }>;
}

interface CaseSummary {
    id: string;
    treatmentType: string | null;
    destinationCity: string | null;
    status: string;
}

const statusOptions = {
    visa: [
        { value: 'PENDING', label: 'Pending' },
        { value: 'IN_PROGRESS', label: 'In Progress' },
        { value: 'APPROVED', label: 'Approved' },
    ],
    booking: [
        { value: 'NOT_BOOKED', label: 'Not Booked' },
        { value: 'REQUESTED', label: 'Requested' },
        { value: 'BOOKED', label: 'Booked' },
    ],
    pickup: [
        { value: 'NOT_SCHEDULED', label: 'Not Scheduled' },
        { value: 'SCHEDULED', label: 'Scheduled' },
        { value: 'COMPLETED', label: 'Completed' },
    ],
};

const currencyList = ['USD', 'EUR', 'GBP', 'AED', 'AUD', 'CAD', 'INR'];

export default function TravelLogisticsPage() {
    const [plan, setPlan] = useState<TravelPlan | null>(null);
    const [cases, setCases] = useState<CaseSummary[]>([]);
    const [selectedCaseId, setSelectedCaseId] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [requestMessage, setRequestMessage] = useState('');
    const [requestType, setRequestType] = useState('VISA');
    const [amount, setAmount] = useState(1000);
    const [fromCurrency, setFromCurrency] = useState('USD');
    const [toCurrency, setToCurrency] = useState('INR');
    const [exchangeRate, setExchangeRate] = useState<number | null>(null);
    const [rateLoading, setRateLoading] = useState(false);

    useEffect(() => {
        fetchPlan();
    }, []);

    useEffect(() => {
        if (fromCurrency && toCurrency) {
            fetchExchangeRate();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fromCurrency, toCurrency]);

    const fetchPlan = async (caseId?: string) => {
        setLoading(true);
        try {
            const url = caseId ? `/api/patient/travel?caseId=${caseId}` : '/api/patient/travel';
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setPlan(data.plan);
                setCases(data.cases);
                setSelectedCaseId(data.selectedCaseId);
            }
        } catch (error) {
            console.error('Error loading travel plan:', error);
        } finally {
            setLoading(false);
        }
    };

    const updatePlan = async (updates: Record<string, any>) => {
        if (!selectedCaseId) return;
        setSaving(true);
        try {
            const res = await fetch('/api/patient/travel', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId: selectedCaseId,
                    updates,
                }),
            });
            if (res.ok) {
                const data = await res.json();
                setPlan(data.plan);
            }
        } catch (error) {
            console.error('Error updating travel plan:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleRequestSupport = async (type: string, details?: string) => {
        if (!selectedCaseId) return;
        try {
            const res = await fetch('/api/patient/travel/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    caseId: selectedCaseId,
                    type,
                    details,
                }),
            });
            if (res.ok) {
                fetchPlan(selectedCaseId);
            }
        } catch (error) {
            console.error('Error requesting support:', error);
        }
    };

    const handleChecklistToggle = (listKey: 'visaChecklist' | 'travelDocuments', itemId: string, newStatus: string) => {
        if (!plan) return;
        const updatedList = plan[listKey].map((item) =>
            item.id === itemId ? { ...item, status: newStatus } : item
        );
        setPlan({ ...plan, [listKey]: updatedList });
        updatePlan({ [listKey]: updatedList });
    };

    const fetchExchangeRate = async () => {
        if (fromCurrency === toCurrency) {
            setExchangeRate(1);
            return;
        }
        setRateLoading(true);
        try {
            // Use our API endpoint for better error handling and caching
            const res = await fetch(
                `/api/travel/currency?from=${fromCurrency}&to=${toCurrency}`
            );
            if (res.ok) {
                const data = await res.json();
                setExchangeRate(data.rate || null);
            } else {
                // Fallback to direct API call
                const fallbackRes = await fetch(
                    `https://api.exchangerate.host/latest?base=${fromCurrency}&symbols=${toCurrency}`
                );
                if (fallbackRes.ok) {
                    const fallbackData = await fallbackRes.json();
                    setExchangeRate(fallbackData.rates?.[toCurrency] || null);
                }
            }
        } catch (error) {
            console.error('Error fetching exchange rate:', error);
        } finally {
            setRateLoading(false);
        }
    };

    const convertedAmount = useMemo(() => {
        if (exchangeRate === null) return '...';
        return (amount * exchangeRate).toFixed(2);
    }, [amount, exchangeRate]);

    if (loading) {
        return (
            <DashboardLayout
                navLinks={patientNavLinks}
                title="Travel & Logistics"
            >
                <div className={styles.loading}>Loading travel assistance...</div>
            </DashboardLayout>
        );
    }

    if (!plan) {
        return (
            <DashboardLayout
                navLinks={patientNavLinks}
                title="Travel & Logistics"
            >
                <div className={styles.loading}>No travel plan found.</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout
            navLinks={patientNavLinks}
            title="Travel & Logistics"
        >
            <div className={styles.page}>
                <div className={styles.pageHeader}>
                    <div>
                        <h1>Travel & Logistics</h1>
                        <p>Manage visas, flights, hotels, emergency contacts, and more.</p>
                    </div>
                    {cases.length > 1 && (
                        <select
                            value={selectedCaseId}
                            onChange={(e) => {
                                setSelectedCaseId(e.target.value);
                                fetchPlan(e.target.value);
                            }}
                            className={styles.caseSelect}
                        >
                            {cases.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.treatmentType || 'Treatment'} — {c.destinationCity || 'Destination'}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <section className={styles.statusGrid}>
                    <StatusCard
                        title="Visa Support"
                        icon={<Plane className={styles.cardIcon} />}
                        status={plan.visaStatus}
                        statusOptions={statusOptions.visa}
                        notes={plan.visaNotes || ''}
                        placeholder="Add notes about your visa application..."
                        onStatusChange={(value) => updatePlan({ visaStatus: value })}
                        onNotesSave={(value) => updatePlan({ visaNotes: value })}
                        onRequest={() => handleRequestSupport('VISA', 'Visa assistance required')}
                        saving={saving}
                    />
                    <StatusCard
                        title="Flight Booking"
                        icon={<Plane className={styles.cardIcon} />}
                        status={plan.flightStatus}
                        statusOptions={statusOptions.booking}
                        notes={plan.flightDetails || ''}
                        placeholder="Add flight preferences, dates, or booking references..."
                        onStatusChange={(value) => updatePlan({ flightStatus: value })}
                        onNotesSave={(value) => updatePlan({ flightDetails: value })}
                        onRequest={() => handleRequestSupport('FLIGHT', 'Flight booking support')}
                        saving={saving}
                    />
                    <StatusCard
                        title="Hotel & Accommodation"
                        icon={<MapPin className={styles.cardIcon} />}
                        status={plan.hotelStatus}
                        statusOptions={statusOptions.booking}
                        notes={plan.hotelDetails || ''}
                        placeholder="Preferred hotel category, location, or special requirements..."
                        onStatusChange={(value) => updatePlan({ hotelStatus: value })}
                        onNotesSave={(value) => updatePlan({ hotelDetails: value })}
                        onRequest={() => handleRequestSupport('HOTEL', 'Hotel booking support')}
                        saving={saving}
                    />
                    <StatusCard
                        title="Airport Pickup"
                        icon={<MapPin className={styles.cardIcon} />}
                        status={plan.airportPickupStatus}
                        statusOptions={statusOptions.pickup}
                        notes={plan.airportPickupDetails || ''}
                        placeholder="Arrival details, flight number, passenger count..."
                        onStatusChange={(value) => updatePlan({ airportPickupStatus: value })}
                        onNotesSave={(value) => updatePlan({ airportPickupDetails: value })}
                        onRequest={() => handleRequestSupport('AIRPORT', 'Airport pickup assistance')}
                        saving={saving}
                    />
                </section>

                <section className={styles.gridTwo}>
                    <ChecklistCard
                        title="Visa Checklist"
                        items={plan.visaChecklist}
                        onToggle={(id, status) => handleChecklistToggle('visaChecklist', id, status)}
                    />
                    <ChecklistCard
                        title="Travel Documents"
                        items={plan.travelDocuments}
                        onToggle={(id, status) => handleChecklistToggle('travelDocuments', id, status)}
                    />
                </section>

                <section className={styles.gridTwo}>
                    <ItineraryCard itinerary={plan.itinerary} />
                    <LocalGuideCard info={plan.localGuideInfo} destination={cases.find((c) => c.id === selectedCaseId)?.destinationCity || ''} />
                </section>

                <section className={styles.gridTwo}>
                    <EmergencyContactsCard contacts={plan.emergencyContacts} />
                    <InsuranceCard
                        options={plan.insuranceOptions}
                        onRequestInsurance={() => handleRequestSupport('INSURANCE', 'Need insurance recommendations')}
                    />
                </section>

                    <section className={styles.gridTwo}>
                        <CurrencyExchangeCard
                            amount={amount}
                            onAmountChange={setAmount}
                            fromCurrency={fromCurrency}
                            toCurrency={toCurrency}
                            onFromChange={setFromCurrency}
                            onToChange={setToCurrency}
                            convertedAmount={convertedAmount}
                            loading={rateLoading}
                            exchangeRate={exchangeRate}
                        />
                        <TravelRequestCard
                            type={requestType}
                            details={requestMessage}
                            onTypeChange={setRequestType}
                            onDetailsChange={setRequestMessage}
                            onSubmit={() => {
                                handleRequestSupport(requestType, requestMessage);
                                setRequestMessage('');
                            }}
                            requests={plan.requests}
                        />
                    </section>
            </div>
        </DashboardLayout>
    );
}

function StatusCard({
    title,
    icon,
    status,
    statusOptions,
    notes,
    placeholder,
    onStatusChange,
    onNotesSave,
    onRequest,
    saving,
}: {
    title: string;
    icon: ReactNode;
    status: string;
    statusOptions: { value: string; label: string }[];
    notes: string;
    placeholder: string;
    onStatusChange: (value: string) => void;
    onNotesSave: (notes: string) => void;
    onRequest: () => void;
    saving: boolean;
}) {
    const [draftNotes, setDraftNotes] = useState(notes);

    useEffect(() => {
        setDraftNotes(notes);
    }, [notes]);

    return (
        <div className={styles.statusCard}>
            <div className={styles.statusHeader}>
                {icon}
                <div>
                    <h3>{title}</h3>
                    <p>Status updates are shared with your travel coordinator.</p>
                </div>
            </div>
            <select
                value={status}
                onChange={(e) => onStatusChange(e.target.value)}
                className={styles.statusSelect}
            >
                {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <textarea
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder={placeholder}
            />
            <div className={styles.statusActions}>
                <button
                    onClick={() => onNotesSave(draftNotes)}
                    disabled={saving}
                >
                    Save Notes
                </button>
                <button className={styles.secondary} onClick={onRequest}>
                    Request Support
                </button>
            </div>
        </div>
    );
}

function ChecklistCard({
    title,
    items,
    onToggle,
}: {
    title: string;
    items: Array<{ id: string; title?: string; label?: string; status: string; description?: string; required?: boolean }>;
    onToggle: (id: string, status: string) => void;
}) {
    return (
        <div className={styles.card}>
            <div className={styles.cardHeader}>
                <h3>{title}</h3>
            </div>
            <div className={styles.checklist}>
                {items.map((item) => (
                    <label key={item.id} className={styles.checklistItem}>
                        <input
                            type="checkbox"
                            checked={item.status === 'COMPLETED'}
                            onChange={(e) => onToggle(item.id, e.target.checked ? 'COMPLETED' : 'PENDING')}
                        />
                        <div>
                            <strong>{item.title || item.label}</strong>
                            {item.description && <p>{item.description}</p>}
                            {item.required && <span className={styles.required}>Required</span>}
                        </div>
                    </label>
                ))}
            </div>
        </div>
    );
}

function ItineraryCard({ itinerary }: { itinerary: Array<{ day: string; items: string[] }> }) {
    return (
        <div className={styles.card}>
            <div className={styles.cardHeader}>
                <h3>Travel Itinerary</h3>
            </div>
            <div className={styles.itinerary}>
                {itinerary.map((day) => (
                    <div key={day.day} className={styles.itineraryDay}>
                        <h4>{day.day}</h4>
                        <ul>
                            {day.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}

function LocalGuideCard({
    info,
    destination,
}: {
    info: TravelPlan['localGuideInfo'];
    destination: string;
}) {
    return (
        <div className={styles.card}>
            <div className={styles.cardHeader}>
                <h3>Local Guide — {info.city || destination || 'Destination'}</h3>
            </div>
            <div className={styles.localGuide}>
                <section>
                    <h4>Highlights</h4>
                    <ul>
                        {(info.highlights || ['Top medical facilities nearby']).map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </section>
                <section>
                    <h4>Safety Tips</h4>
                    <ul>
                        {(info.safetyTips || ['Keep emergency contacts accessible']).map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </section>
                <section>
                    <h4>Cultural Tips</h4>
                    <ul>
                        {(info.culturalTips || ['English widely spoken in hospitals']).map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
}

function EmergencyContactsCard({ contacts }: { contacts: TravelPlan['emergencyContacts'] }) {
    return (
        <div className={styles.card}>
            <div className={styles.cardHeader}>
                <h3>Emergency Contacts</h3>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
                    Save these numbers for quick access
                </p>
            </div>
            <div className={styles.contacts}>
                {contacts.length > 0 ? (
                    contacts.map((contact, idx) => (
                        <div key={contact.phone || idx} className={styles.contactItem}>
                            <Phone className={styles.icon} />
                            <div>
                                <strong>{contact.name}</strong>
                                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.25rem 0 0' }}>
                                    {contact.type || 'Emergency'}
                                </p>
                            </div>
                            <a href={`tel:${contact.phone}`} className={styles.callButton}>
                                {contact.phone}
                            </a>
                        </div>
                    ))
                ) : (
                    <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                        Emergency contacts will be provided by your travel coordinator.
                    </p>
                )}
            </div>
        </div>
    );
}

function InsuranceCard({
    options,
    onRequestInsurance,
}: {
    options: TravelPlan['insuranceOptions'];
    onRequestInsurance: () => void;
}) {
    return (
        <div className={styles.card}>
            <div className={styles.cardHeader}>
                <div>
                    <h3>Travel Insurance</h3>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.25rem 0 0' }}>
                        Recommended plans for international medical travel
                    </p>
                </div>
                <button onClick={onRequestInsurance} className={styles.secondary}>
                    Request Quote
                </button>
            </div>
            <div className={styles.insuranceGrid}>
                {options.length > 0 ? (
                    options.map((option, idx) => (
                        <div key={option.plan || idx} className={styles.insuranceCard}>
                            <Shield className={styles.icon} />
                            <h4>{option.provider}</h4>
                            <p style={{ fontWeight: 600, margin: '0.5rem 0' }}>{option.plan}</p>
                            <ul>
                                <li><strong>Coverage:</strong> {option.coverage}</li>
                                <li><strong>Premium:</strong> {option.premium}</li>
                                {option.notes && <li style={{ fontSize: '0.875rem', color: '#6b7280' }}>{option.notes}</li>}
                            </ul>
                        </div>
                    ))
                ) : (
                    <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                        Insurance recommendations will be provided by your travel coordinator.
                    </p>
                )}
            </div>
        </div>
    );
}

function CurrencyExchangeCard({
    amount,
    onAmountChange,
    fromCurrency,
    toCurrency,
    onFromChange,
    onToChange,
    convertedAmount,
    loading,
}: {
    amount: number;
    onAmountChange: (value: number) => void;
    fromCurrency: string;
    toCurrency: string;
    onFromChange: (value: string) => void;
    onToChange: (value: string) => void;
    convertedAmount: string;
    loading: boolean;
}) {
    return (
        <div className={styles.card}>
            <div className={styles.cardHeader}>
                <h3>Currency Exchange</h3>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.25rem 0 0' }}>
                    Real-time exchange rates
                </p>
            </div>
            <div className={styles.currencyGrid}>
                <div className={styles.currencyField}>
                    <label>Amount</label>
                    <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={amount}
                        onChange={(e) => onAmountChange(parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                    />
                </div>
                <div className={styles.currencyField}>
                    <label>From</label>
                    <select value={fromCurrency} onChange={(e) => onFromChange(e.target.value)}>
                        {currencyList.map((currency) => (
                            <option key={currency} value={currency}>
                                {currency}
                            </option>
                        ))}
                    </select>
                </div>
                <div className={styles.currencyField}>
                    <label>To</label>
                    <select value={toCurrency} onChange={(e) => onToChange(e.target.value)}>
                        {currencyList.map((currency) => (
                            <option key={currency} value={currency}>
                                {currency}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            <div className={styles.currencyResult}>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.5rem' }}>Converted Amount</p>
                <strong style={{ fontSize: '1.5rem', color: '#111827' }}>
                    {loading ? 'Fetching rate...' : `${convertedAmount} ${toCurrency}`}
                </strong>
                {!loading && exchangeRate && exchangeRate !== 1 && (
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: '0.5rem 0 0' }}>
                        Rate: 1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
                    </p>
                )}
            </div>
        </div>
    );
}

function TravelRequestCard({
    type,
    details,
    onTypeChange,
    onDetailsChange,
    onSubmit,
    requests,
}: {
    type: string;
    details: string;
    onTypeChange: (value: string) => void;
    onDetailsChange: (value: string) => void;
    onSubmit: () => void;
    requests: TravelPlan['requests'];
}) {
    return (
        <div className={styles.card}>
            <div className={styles.cardHeader}>
                <h3>Travel Assistance Requests</h3>
            </div>
            <div className={styles.requestForm}>
                <div className={styles.currencyField}>
                    <label>Request Type</label>
                    <select value={type} onChange={(e) => onTypeChange(e.target.value)}>
                        <option value="VISA">Visa Support</option>
                        <option value="FLIGHT">Flight Booking</option>
                        <option value="HOTEL">Hotel Booking</option>
                        <option value="AIRPORT">Airport Pickup</option>
                        <option value="INSURANCE">Insurance</option>
                        <option value="ITINERARY">Itinerary</option>
                        <option value="DOCUMENT">Travel Documents</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>
                <textarea
                    value={details}
                    onChange={(e) => onDetailsChange(e.target.value)}
                    placeholder="Describe your request..."
                    rows={3}
                />
                <button onClick={onSubmit}>Submit Request</button>
            </div>
            {requests.length > 0 && (
                <div className={styles.requestsList}>
                    <h4>Recent Requests</h4>
                    <ul>
                        {requests.slice(0, 5).map((request) => (
                            <li key={request.id}>
                                <div>
                                    <strong>{request.type}</strong> — {request.status}
                                </div>
                                {request.details && <p>{request.details}</p>}
                                <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

