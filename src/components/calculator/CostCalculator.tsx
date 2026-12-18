'use client';

import { useState, useEffect } from 'react';
import { Calculator, DollarSign, Plane, Hotel, Heart, Download, TrendingDown, MapPin, RefreshCw } from 'lucide-react';
import styles from './CostCalculator.module.css';
import { trackEvent } from '@/lib/analytics';

interface CostBreakdown {
  treatment: number;
  hospital: number;
  accommodation: number;
  flights: number;
  visa: number;
  local: number;
  total: number;
  savings: number;
}

const TREATMENTS = [
  { value: 'cardiac-bypass', label: 'Cardiac Bypass Surgery', basePrice: 7000, usPrice: 100000 },
  { value: 'knee-replacement', label: 'Knee Replacement', basePrice: 5500, usPrice: 50000 },
  { value: 'hip-replacement', label: 'Hip Replacement', basePrice: 6000, usPrice: 45000 },
  { value: 'spine-surgery', label: 'Spine Surgery', basePrice: 8000, usPrice: 110000 },
  { value: 'cancer-treatment', label: 'Cancer Treatment', basePrice: 12000, usPrice: 150000 },
  { value: 'ivf', label: 'IVF Treatment', basePrice: 3500, usPrice: 20000 },
  { value: 'dental-implant', label: 'Dental Implants', basePrice: 800, usPrice: 4000 },
  { value: 'cosmetic-surgery', label: 'Cosmetic Surgery', basePrice: 3000, usPrice: 15000 },
  { value: 'liver-transplant', label: 'Liver Transplant', basePrice: 35000, usPrice: 500000 },
  { value: 'kidney-transplant', label: 'Kidney Transplant', basePrice: 20000, usPrice: 400000 },
];

const HOSPITAL_GRADES = [
  { value: '3star', label: '3-Star Hospital', multiplier: 0.8 },
  { value: '4star', label: '4-Star Hospital', multiplier: 1.0 },
  { value: '5star', label: '5-Star Hospital', multiplier: 1.3 },
];

const DESTINATIONS = [
  { value: 'delhi', label: 'Delhi NCR', multiplier: 1.0 },
  { value: 'mumbai', label: 'Mumbai', multiplier: 1.1 },
  { value: 'bangalore', label: 'Bangalore', multiplier: 1.05 },
  { value: 'chennai', label: 'Chennai', multiplier: 0.95 },
  { value: 'hyderabad', label: 'Hyderabad', multiplier: 0.95 },
  { value: 'pune', label: 'Pune', multiplier: 0.98 },
  { value: 'kolkata', label: 'Kolkata', multiplier: 0.9 },
  { value: 'kerala', label: 'Kerala', multiplier: 0.92 },
];

const CURRENCIES = [
  { code: 'USD', symbol: '$', rate: 1.0, name: 'US Dollar' },
  { code: 'EUR', symbol: '€', rate: 0.92, name: 'Euro' },
  { code: 'GBP', symbol: '£', rate: 0.79, name: 'British Pound' },
  { code: 'AUD', symbol: 'A$', rate: 1.52, name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', rate: 1.36, name: 'Canadian Dollar' },
  { code: 'INR', symbol: '₹', rate: 83.0, name: 'Indian Rupee' },
];

const ACCOMMODATION_LEVELS = [
  { value: 'budget', label: 'Budget Hotel', perDay: 30 },
  { value: 'standard', label: 'Standard Hotel', perDay: 50 },
  { value: 'premium', label: 'Premium Hotel', perDay: 80 },
  { value: 'luxury', label: 'Luxury Hotel', perDay: 150 },
];

export default function CostCalculator() {
  const [treatment, setTreatment] = useState('');
  const [destination, setDestination] = useState('delhi');
  const [hospitalGrade, setHospitalGrade] = useState('4star');
  const [stayDuration, setStayDuration] = useState(7);
  const [accommodation, setAccommodation] = useState('standard');
  const [includeFlights, setIncludeFlights] = useState(true);
  const [companions, setCompanions] = useState(0);
  const [currency, setCurrency] = useState('USD');
  const [showResults, setShowResults] = useState(false);
  const [breakdown, setBreakdown] = useState<CostBreakdown | null>(null);

  useEffect(() => {
    setShowResults(false);
  }, [treatment, destination, hospitalGrade, stayDuration, accommodation, includeFlights, companions]);

  const calculateCost = () => {
    if (!treatment) {
      alert('Please select a treatment');
      return;
    }

    const selectedTreatment = TREATMENTS.find(t => t.value === treatment);
    const selectedGrade = HOSPITAL_GRADES.find(g => g.value === hospitalGrade);
    const selectedAccommodation = ACCOMMODATION_LEVELS.find(a => a.value === accommodation);
    const selectedDestination = DESTINATIONS.find(d => d.value === destination);
    const days = stayDuration;

    if (!selectedTreatment || !selectedGrade || !selectedAccommodation || !selectedDestination) return;

    // Calculate treatment cost (with destination multiplier)
    const treatmentCost = selectedTreatment.basePrice * selectedGrade.multiplier * selectedDestination.multiplier;

    // Hospital stay cost (post-procedure care)
    const hospitalStayCost = 200 * Math.min(days, 7); // First week in hospital

    // Accommodation cost (for patient + companions)
    const totalPeople = 1 + companions;
    const accommodationCost = selectedAccommodation.perDay * days * totalPeople * 0.7; // Discount for companions

    // Flight costs
    const flightCost = includeFlights ? 800 * totalPeople : 0;

    // Visa costs
    const visaCost = 50 * totalPeople;

    // Local transportation and misc
    const localCost = 500 + (companions * 200);

    // Total
    const total = treatmentCost + hospitalStayCost + accommodationCost + flightCost + visaCost + localCost;

    // Savings compared to US
    const savings = selectedTreatment.usPrice - total;


    const result: CostBreakdown = {
      treatment: treatmentCost,
      hospital: hospitalStayCost,
      accommodation: accommodationCost,
      flights: flightCost,
      visa: visaCost,
      local: localCost,
      total: total,
      savings: savings,
    };

    setBreakdown(result);
    setShowResults(true);

    trackEvent('calculator_usage', {
      treatment,
      destination,
      value: total
    });
  };

  const formatCurrency = (amount: number) => {
    const selectedCurrency = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0];
    const convertedAmount = amount * selectedCurrency.rate;

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: selectedCurrency.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(convertedAmount);
  };

  const downloadPDF = () => {
    window.print();
  };

  return (
    <div className={styles.calculator}>
      <div className={styles.header}>
        <div className={styles.headerIcon}>
          <Calculator size={32} />
        </div>
        <h2 className={styles.title}>Treatment Cost Calculator</h2>
        <p className={styles.subtitle}>Get instant cost estimates for your medical treatment in India</p>
      </div>

      <div className={styles.calculatorBody}>
        {/* Currency Selector */}
        <div className={styles.formGroup}>
          <label htmlFor="estimate-currency" className={styles.label}>
            <RefreshCw size={18} />
            Currency
          </label>
          <select id="estimate-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className={styles.select}
          >
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code}>
                {c.symbol} {c.name} ({c.code})
              </option>
            ))}
          </select>
        </div>

        {/* Treatment Selection */}
        <div className={styles.formGroup}>
          <label htmlFor="estimate-treatment" className={styles.label}>
            <Heart size={18} />
            Select Treatment
          </label>
          <select id="estimate-treatment"
            value={treatment}
            onChange={(e) => setTreatment(e.target.value)}
            className={styles.select}
          >
            <option value="">Choose a treatment...</option>
            {TREATMENTS.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Destination Selector */}
        <div className={styles.formGroup}>
          <label htmlFor="estimate-destination" className={styles.label}>
            <MapPin size={18} />
            Destination City
          </label>
          <select id="estimate-destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className={styles.select}
          >
            {DESTINATIONS.map(d => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>

        {/* Hospital Grade */}
        <div className={styles.formGroup}>
          <label className={styles.label}>
            Hospital Grade
          </label>
          <div className={styles.radioGroup}>
            {HOSPITAL_GRADES.map(grade => (
              <label key={grade.value} className={styles.radioLabel}>
                <input
                  type="radio"
                  name="hospitalGrade"
                  value={grade.value}
                  checked={hospitalGrade === grade.value}
                  onChange={(e) => setHospitalGrade(e.target.value)}
                  className={styles.radioInput}
                />
                <span className={styles.radioText}>{grade.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Stay Duration Slider */}
        <div className={styles.formGroup}>
          <label className={styles.label}>
            <Hotel size={18} />
            Stay Duration: {stayDuration} {stayDuration === 1 ? 'Day' : 'Days'}
          </label>
          <div className={styles.sliderContainer}>
            <input
              type="range"
              min="3"
              max="30"
              step="1"
              value={stayDuration}
              onChange={(e) => setStayDuration(parseInt(e.target.value))}
              className={styles.slider}
              style={{ '--slider-percentage': `${((stayDuration - 3) / 27) * 100}%` } as React.CSSProperties}
            />
            <div className={styles.sliderLabels}>
              <span>3 days</span>
              <span>1 week</span>
              <span>2 weeks</span>
              <span>1 month</span>
            </div>
          </div>
        </div>

        {/* Accommodation */}
        <div className={styles.formGroup}>
          <label className={styles.label}>
            Accommodation Level
          </label>
          <div className={styles.radioGroup}>
            {ACCOMMODATION_LEVELS.map(level => (
              <label key={level.value} className={styles.radioLabel}>
                <input
                  type="radio"
                  name="accommodation"
                  value={level.value}
                  checked={accommodation === level.value}
                  onChange={(e) => setAccommodation(e.target.value)}
                  className={styles.radioInput}
                />
                <span className={styles.radioText}>{level.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Flights */}
        <div className={styles.formGroup}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={includeFlights}
              onChange={(e) => setIncludeFlights(e.target.checked)}
              className={styles.checkbox}
            />
            <Plane size={18} />
            <span>Include Flight Tickets</span>
          </label>
        </div>

        {/* Companions */}
        <div className={styles.formGroup}>
          <label className={styles.label}>
            Number of Companions
          </label>
          <div className={styles.pillGroup}>
            {[0, 1, 2, 3].map(num => (
              <button
                key={num}
                type="button"
                onClick={() => setCompanions(num)}
                className={`${styles.pill} ${companions === num ? styles.pillActive : ''}`}
              >
                {num === 0 ? 'None' : num}
              </button>
            ))}
          </div>
        </div>

        {/* Calculate Button */}
        <button onClick={calculateCost} className={styles.calculateButton}>
          <Calculator size={20} />
          Calculate Total Cost
        </button>
      </div>

      {/* Results */}
      {showResults && breakdown && (
        <div className={styles.results}>
          <div className={styles.totalCard}>
            <div className={styles.totalLabel}>Total Estimated Cost</div>
            <div className={styles.totalAmount}>{formatCurrency(breakdown.total)}</div>
            <div className={styles.savingsRow}>
              <TrendingDown size={20} />
              <span>{formatCurrency(Math.abs(breakdown.savings))} {breakdown.savings >= 0 ? 'below' : 'above'} the US comparison price</span>
            </div>
          </div>

          <div className={styles.breakdownTitle}>Cost Breakdown</div>
          <div className={styles.breakdownList}>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownLabel}>Treatment Cost</span>
              <span className={styles.breakdownValue}>{formatCurrency(breakdown.treatment)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownLabel}>Hospital Stay</span>
              <span className={styles.breakdownValue}>{formatCurrency(breakdown.hospital)}</span>
            </div>
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownLabel}>Accommodation</span>
              <span className={styles.breakdownValue}>{formatCurrency(breakdown.accommodation)}</span>
            </div>
            {breakdown.flights > 0 && (
              <div className={styles.breakdownItem}>
                <span className={styles.breakdownLabel}>Flight Tickets</span>
                <span className={styles.breakdownValue}>{formatCurrency(breakdown.flights)}</span>
              </div>
            )}
            <div className={styles.breakdownItem}>
              <span className={styles.breakdownLabel}>Visa & Misc</span>
              <span className={styles.breakdownValue}>{formatCurrency(breakdown.visa + breakdown.local)}</span>
            </div>
          </div>

          {/* Pie Chart Visual */}
          <div className={styles.pieChart}>
            <div className={styles.pieSegment} style={{
              background: `conic-gradient(
                #11766e 0% ${(breakdown.treatment / breakdown.total) * 100}%,
                #14b8a6 ${(breakdown.treatment / breakdown.total) * 100}% ${((breakdown.treatment + breakdown.hospital) / breakdown.total) * 100}%,
                #5eead4 ${((breakdown.treatment + breakdown.hospital) / breakdown.total) * 100}% ${((breakdown.treatment + breakdown.hospital + breakdown.accommodation) / breakdown.total) * 100}%,
                #99f6e4 ${((breakdown.treatment + breakdown.hospital + breakdown.accommodation) / breakdown.total) * 100}% 100%
              )`
            }}>
              <div className={styles.pieCenter}></div>
            </div>
          </div>

          <div className={styles.actions}>
            <button onClick={downloadPDF} className={styles.downloadButton}>
              <Download size={18} />
              Download Estimate
            </button>
            <a href="/get-treatment-plan" className={styles.quoteButton}>
              Get Detailed Quote
            </a>
          </div>

          <div className={styles.disclaimer}>
            * This is an estimate. Final costs may vary based on your specific medical condition, chosen hospital, and treatment plan.
          </div>
        </div>
      )}
    </div>
  );
}

