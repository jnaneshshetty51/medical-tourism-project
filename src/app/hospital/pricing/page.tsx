'use client';

import { useState, useEffect } from 'react';
import styles from './pricing.module.css';

interface CurrencyRate {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  lastUpdated: string;
  source: string;
}

interface PricingRule {
  id: string;
  name: string;
  ruleType: string;
  discountType: string;
  discountValue: number;
  conditions: any;
  validFrom?: string;
  validUntil?: string;
  isActive: boolean;
  usageCount: number;
}

interface GeoPricing {
  id: string;
  country?: string;
  region?: string;
  treatmentType?: string;
  adjustmentType: string;
  adjustmentValue: number;
  reason?: string;
}

interface LoyaltyDiscount {
  id: string;
  name: string;
  minCases: number;
  discountType: string;
  discountValue: number;
  usageCount: number;
}

export default function PricingManagementPage() {
  const [activeTab, setActiveTab] = useState<
    'currency' | 'rules' | 'geo' | 'loyalty'
  >('currency');
  const [currencies, setCurrencies] = useState<CurrencyRate[]>([]);
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [geoPricings, setGeoPricings] = useState<GeoPricing[]>([]);
  const [loyaltyDiscounts, setLoyaltyDiscounts] = useState<LoyaltyDiscount[]>([]);
  const [loading, setLoading] = useState(true);

  // Currency converter
  const [converter, setConverter] = useState({
    amount: 1000,
    from: 'USD',
    to: 'INR',
    result: null as number | null,
  });

  // Forms
  const [showCurrencyForm, setShowCurrencyForm] = useState(false);
  const [currencyForm, setCurrencyForm] = useState({
    fromCurrency: 'USD',
    toCurrency: 'INR',
    rate: '',
  });

  const [showRuleForm, setShowRuleForm] = useState(false);
  const [ruleForm, setRuleForm] = useState({
    name: '',
    ruleType: 'SEASONAL',
    discountType: 'PERCENTAGE',
    discountValue: '',
    validFrom: '',
    validUntil: '',
  });

  const [showGeoForm, setShowGeoForm] = useState(false);
  const [geoForm, setGeoForm] = useState({
    country: '',
    treatmentType: '',
    adjustmentType: 'PERCENTAGE',
    adjustmentValue: '',
    reason: '',
  });

  const [showLoyaltyForm, setShowLoyaltyForm] = useState(false);
  const [loyaltyForm, setLoyaltyForm] = useState({
    name: '',
    minCases: '2',
    discountType: 'PERCENTAGE',
    discountValue: '',
  });

  const currencies_list = ['USD', 'EUR', 'GBP', 'INR', 'AED', 'AUD', 'CAD', 'SGD'];

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'currency') {
        const res = await fetch('/api/hospital/pricing/currency');
        const data = await res.json();
        if (res.ok) setCurrencies(data.rates || []);
      } else if (activeTab === 'rules') {
        const res = await fetch('/api/hospital/pricing/rules');
        const data = await res.json();
        if (res.ok) setRules(data.rules || []);
      } else if (activeTab === 'geo') {
        const res = await fetch('/api/hospital/pricing/geo');
        const data = await res.json();
        if (res.ok) setGeoPricings(data.geoPricings || []);
      } else if (activeTab === 'loyalty') {
        const res = await fetch('/api/hospital/pricing/loyalty');
        const data = await res.json();
        if (res.ok) setLoyaltyDiscounts(data.discounts || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConvert = async () => {
    try {
      const res = await fetch('/api/hospital/pricing/currency/convert', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: converter.amount,
          fromCurrency: converter.from,
          toCurrency: converter.to,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setConverter({ ...converter, result: data.toAmount });
      }
    } catch (error) {
      console.error('Error converting:', error);
    }
  };

  const handleCreateCurrency = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/pricing/currency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currencyForm),
      });

      if (res.ok) {
        alert('Exchange rate created!');
        setShowCurrencyForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error creating rate:', error);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/pricing/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleForm),
      });

      if (res.ok) {
        alert('Pricing rule created!');
        setShowRuleForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error creating rule:', error);
    }
  };

  const handleCreateGeo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/pricing/geo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(geoForm),
      });

      if (res.ok) {
        alert('Geo pricing created!');
        setShowGeoForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error creating geo pricing:', error);
    }
  };

  const handleCreateLoyalty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hospital/pricing/loyalty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loyaltyForm),
      });

      if (res.ok) {
        alert('Loyalty discount created!');
        setShowLoyaltyForm(false);
        fetchData();
      }
    } catch (error) {
      console.error('Error creating loyalty discount:', error);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Multi-Currency & Dynamic Pricing</h1>
          <p className={styles.subtitle}>
            Manage currencies, geo-pricing, and discount rules
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'currency' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('currency')}
        >
          💱 Currency Rates
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'rules' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('rules')}
        >
          📋 Pricing Rules
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'geo' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('geo')}
        >
          🌍 Geo Pricing
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'loyalty' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('loyalty')}
        >
          ⭐ Loyalty Discounts
        </button>
      </div>

      {/* Currency Tab */}
      {activeTab === 'currency' && (
        <div className={styles.content}>
          {/* Currency Converter */}
          <div className={styles.converter}>
            <h2>💱 Currency Converter</h2>
            <div className={styles.converterForm}>
              <input
                type="number"
                value={converter.amount}
                onChange={(e) =>
                  setConverter({ ...converter, amount: parseFloat(e.target.value) })
                }
                className={styles.amountInput}
              />
              <select
                value={converter.from}
                onChange={(e) => setConverter({ ...converter, from: e.target.value })}
              >
                {currencies_list.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className={styles.toArrow}>→</span>
              <select
                value={converter.to}
                onChange={(e) => setConverter({ ...converter, to: e.target.value })}
              >
                {currencies_list.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button onClick={handleConvert} className={styles.convertButton}>
                Convert
              </button>
            </div>
            {converter.result !== null && (
              <div className={styles.result}>
                {converter.amount} {converter.from} ={' '}
                <strong>
                  {converter.result.toFixed(2)} {converter.to}
                </strong>
              </div>
            )}
          </div>

          {/* Exchange Rates List */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Exchange Rates</h2>
              <button
                className={styles.addButton}
                onClick={() => setShowCurrencyForm(!showCurrencyForm)}
              >
                {showCurrencyForm ? 'Cancel' : '+ Add Rate'}
              </button>
            </div>

            {showCurrencyForm && (
              <form onSubmit={handleCreateCurrency} className={styles.form}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>From Currency</label>
                    <select
                      value={currencyForm.fromCurrency}
                      onChange={(e) =>
                        setCurrencyForm({
                          ...currencyForm,
                          fromCurrency: e.target.value,
                        })
                      }
                    >
                      {currencies_list.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label>To Currency</label>
                    <select
                      value={currencyForm.toCurrency}
                      onChange={(e) =>
                        setCurrencyForm({
                          ...currencyForm,
                          toCurrency: e.target.value,
                        })
                      }
                    >
                      {currencies_list.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Exchange Rate</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={currencyForm.rate}
                      onChange={(e) =>
                        setCurrencyForm({ ...currencyForm, rate: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <button type="submit" className={styles.submitButton}>
                  Create Rate
                </button>
              </form>
            )}

            <div className={styles.ratesGrid}>
              {currencies.map((rate) => (
                <div key={rate.id} className={styles.rateCard}>
                  <div className={styles.currencyPair}>
                    {rate.fromCurrency} → {rate.toCurrency}
                  </div>
                  <div className={styles.rateValue}>{rate.rate.toFixed(4)}</div>
                  <div className={styles.rateDate}>
                    Updated: {new Date(rate.lastUpdated).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pricing Rules Tab */}
      {activeTab === 'rules' && (
        <div className={styles.content}>
          <div className={styles.sectionHeader}>
            <h2>Pricing Rules</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowRuleForm(!showRuleForm)}
            >
              {showRuleForm ? 'Cancel' : '+ Create Rule'}
            </button>
          </div>

          {showRuleForm && (
            <form onSubmit={handleCreateRule} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Rule Name *</label>
                  <input
                    type="text"
                    value={ruleForm.name}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Rule Type *</label>
                  <select
                    value={ruleForm.ruleType}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, ruleType: e.target.value })
                    }
                  >
                    <option value="SEASONAL">Seasonal Adjustment</option>
                    <option value="EARLY_BIRD">Early Bird Discount</option>
                    <option value="GROUP">Group Booking Discount</option>
                    <option value="BULK_DISCOUNT">Bulk Discount</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Discount Type *</label>
                  <select
                    value={ruleForm.discountType}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, discountType: e.target.value })
                    }
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED_AMOUNT">Fixed Amount</option>
                    <option value="CUSTOM_PRICE">Custom Price</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Discount Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={ruleForm.discountValue}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, discountValue: e.target.value })
                    }
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Valid From</label>
                  <input
                    type="date"
                    value={ruleForm.validFrom}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, validFrom: e.target.value })
                    }
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Valid Until</label>
                  <input
                    type="date"
                    value={ruleForm.validUntil}
                    onChange={(e) =>
                      setRuleForm({ ...ruleForm, validUntil: e.target.value })
                    }
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitButton}>
                Create Rule
              </button>
            </form>
          )}

          <div className={styles.rulesGrid}>
            {rules.map((rule) => (
              <div key={rule.id} className={styles.ruleCard}>
                <div className={styles.ruleHeader}>
                  <h3>{rule.name}</h3>
                  <span className={styles.ruleType}>{rule.ruleType}</span>
                </div>
                <div className={styles.ruleDiscount}>
                  {rule.discountType === 'PERCENTAGE'
                    ? `${rule.discountValue}% off`
                    : `$${rule.discountValue} off`}
                </div>
                {rule.validFrom && rule.validUntil && (
                  <div className={styles.ruleValidity}>
                    {new Date(rule.validFrom).toLocaleDateString()} -{' '}
                    {new Date(rule.validUntil).toLocaleDateString()}
                  </div>
                )}
                <div className={styles.ruleUsage}>Used: {rule.usageCount} times</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Geo Pricing Tab */}
      {activeTab === 'geo' && (
        <div className={styles.content}>
          <div className={styles.sectionHeader}>
            <h2>Geographic Pricing</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowGeoForm(!showGeoForm)}
            >
              {showGeoForm ? 'Cancel' : '+ Add Geo Pricing'}
            </button>
          </div>

          {showGeoForm && (
            <form onSubmit={handleCreateGeo} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Country</label>
                  <input
                    type="text"
                    value={geoForm.country}
                    onChange={(e) =>
                      setGeoForm({ ...geoForm, country: e.target.value })
                    }
                    placeholder="e.g., India, USA"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Treatment Type</label>
                  <input
                    type="text"
                    value={geoForm.treatmentType}
                    onChange={(e) =>
                      setGeoForm({ ...geoForm, treatmentType: e.target.value })
                    }
                    placeholder="Leave empty for all treatments"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Adjustment Type *</label>
                  <select
                    value={geoForm.adjustmentType}
                    onChange={(e) =>
                      setGeoForm({ ...geoForm, adjustmentType: e.target.value })
                    }
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED_AMOUNT">Fixed Amount</option>
                    <option value="CUSTOM_MULTIPLIER">Custom Multiplier</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Adjustment Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={geoForm.adjustmentValue}
                    onChange={(e) =>
                      setGeoForm({ ...geoForm, adjustmentValue: e.target.value })
                    }
                    placeholder="e.g., -10 for 10% discount"
                    required
                  />
                </div>

                <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                  <label>Reason</label>
                  <input
                    type="text"
                    value={geoForm.reason}
                    onChange={(e) =>
                      setGeoForm({ ...geoForm, reason: e.target.value })
                    }
                    placeholder="e.g., Lower cost of living in target market"
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitButton}>
                Create Geo Pricing
              </button>
            </form>
          )}

          <div className={styles.geoPricingList}>
            {geoPricings.map((geo) => (
              <div key={geo.id} className={styles.geoCard}>
                <div className={styles.geoLocation}>
                  🌍 {geo.country || geo.region || 'Global'}
                </div>
                {geo.treatmentType && (
                  <div className={styles.geoTreatment}>{geo.treatmentType}</div>
                )}
                <div className={styles.geoAdjustment}>
                  {geo.adjustmentType === 'PERCENTAGE'
                    ? `${geo.adjustmentValue > 0 ? '+' : ''}${geo.adjustmentValue}%`
                    : geo.adjustmentType === 'CUSTOM_MULTIPLIER'
                    ? `×${geo.adjustmentValue}`
                    : `$${geo.adjustmentValue}`}
                </div>
                {geo.reason && <div className={styles.geoReason}>{geo.reason}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loyalty Tab */}
      {activeTab === 'loyalty' && (
        <div className={styles.content}>
          <div className={styles.sectionHeader}>
            <h2>Loyalty Discounts</h2>
            <button
              className={styles.addButton}
              onClick={() => setShowLoyaltyForm(!showLoyaltyForm)}
            >
              {showLoyaltyForm ? 'Cancel' : '+ Create Discount'}
            </button>
          </div>

          {showLoyaltyForm && (
            <form onSubmit={handleCreateLoyalty} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Program Name *</label>
                  <input
                    type="text"
                    value={loyaltyForm.name}
                    onChange={(e) =>
                      setLoyaltyForm({ ...loyaltyForm, name: e.target.value })
                    }
                    placeholder="e.g., Returning Patient Discount"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Min Previous Cases *</label>
                  <input
                    type="number"
                    value={loyaltyForm.minCases}
                    onChange={(e) =>
                      setLoyaltyForm({ ...loyaltyForm, minCases: e.target.value })
                    }
                    min="1"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Discount Type *</label>
                  <select
                    value={loyaltyForm.discountType}
                    onChange={(e) =>
                      setLoyaltyForm({
                        ...loyaltyForm,
                        discountType: e.target.value,
                      })
                    }
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED_AMOUNT">Fixed Amount</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Discount Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={loyaltyForm.discountValue}
                    onChange={(e) =>
                      setLoyaltyForm({
                        ...loyaltyForm,
                        discountValue: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitButton}>
                Create Loyalty Discount
              </button>
            </form>
          )}

          <div className={styles.loyaltyGrid}>
            {loyaltyDiscounts.map((discount) => (
              <div key={discount.id} className={styles.loyaltyCard}>
                <div className={styles.loyaltyHeader}>
                  <h3>⭐ {discount.name}</h3>
                </div>
                <div className={styles.loyaltyRequirement}>
                  Requires: {discount.minCases} previous case
                  {discount.minCases > 1 ? 's' : ''}
                </div>
                <div className={styles.loyaltyDiscount}>
                  {discount.discountType === 'PERCENTAGE'
                    ? `${discount.discountValue}% discount`
                    : `$${discount.discountValue} off`}
                </div>
                <div className={styles.loyaltyUsage}>
                  Redeemed: {discount.usageCount} times
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

