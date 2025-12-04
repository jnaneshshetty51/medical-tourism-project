'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './pricing.module.css';

interface CurrencyRate {
  id: string;
  currency: string;
  rateToUSD: number;
  lastUpdated: string;
  isActive: boolean;
}

interface PricingRule {
  id: string;
  name: string;
  description?: string;
  ruleType: string;
  country?: string;
  minPrice?: number;
  maxPrice?: number;
  discountPercent?: number;
  seasonStart?: string;
  seasonEnd?: string;
  isActive: boolean;
  hospital?: {
    id: string;
    name: string;
  };
}

interface GeoPricing {
  id: string;
  country: string;
  currency: string;
  priceAdjustment: number;
  isActive: boolean;
}

export default function AdminPricingPage() {
  const router = useRouter();
  const [currencyRates, setCurrencyRates] = useState<CurrencyRate[]>([]);
  const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);
  const [geoPricing, setGeoPricing] = useState<GeoPricing[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'currencies' | 'rules' | 'geo'>('currencies');
  const [filters, setFilters] = useState({
    hospitalId: '',
    ruleType: '',
    country: '',
  });

  // Modal states
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [showGeoModal, setShowGeoModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  useEffect(() => {
    fetchHospitals();
    fetchData();
  }, [filters]);

  const fetchHospitals = async () => {
    try {
      const response = await fetch('/api/admin/hospitals');
      const data = await response.json();
      if (response.ok) {
        setHospitals(data.hospitals || []);
      }
    } catch (error) {
      console.error('Error fetching hospitals:', error);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.hospitalId) params.append('hospitalId', filters.hospitalId);
      if (filters.ruleType) params.append('ruleType', filters.ruleType);
      if (filters.country) params.append('country', filters.country);

      const response = await fetch(`/api/admin/pricing?${params}`);
      const data = await response.json();

      if (response.ok) {
        setCurrencyRates(data.currencyRates || []);
        setPricingRules(data.pricingRules || []);
        setGeoPricing(data.geoPricing || []);
      }
    } catch (error) {
      console.error('Error fetching pricing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateExchangeRates = async () => {
    try {
      const response = await fetch('/api/admin/pricing/update-rates', {
        method: 'POST',
      });
      if (response.ok) {
        alert('Exchange rates updated successfully!');
        fetchData();
      } else {
        alert('Failed to update exchange rates');
      }
    } catch (error) {
      console.error('Error updating rates:', error);
      alert('Error updating exchange rates');
    }
  };

  const toggleActive = async (type: 'currency' | 'rule' | 'geo', id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/pricing/${type}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      if (response.ok) {
        fetchData();
      }
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Pricing & Currency Management</h1>
          <p className={styles.subtitle}>Manage currency rates, pricing rules, and geo-based pricing</p>
        </div>
        <button onClick={updateExchangeRates} className={styles.updateButton}>
          🔄 Update Exchange Rates
        </button>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'currencies' ? styles.active : ''}`}
          onClick={() => setActiveTab('currencies')}
        >
          💱 Currency Rates ({currencyRates.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'rules' ? styles.active : ''}`}
          onClick={() => setActiveTab('rules')}
        >
          📋 Pricing Rules ({pricingRules.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'geo' ? styles.active : ''}`}
          onClick={() => setActiveTab('geo')}
        >
          🌍 Geo Pricing ({geoPricing.length})
        </button>
      </div>

      {activeTab === 'rules' && (
        <div className={styles.filters}>
          <div className={styles.filterGroup}>
            <label>Hospital</label>
            <select
              value={filters.hospitalId}
              onChange={(e) => setFilters({ ...filters, hospitalId: e.target.value })}
            >
              <option value="">All Hospitals</option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>Rule Type</label>
            <select
              value={filters.ruleType}
              onChange={(e) => setFilters({ ...filters, ruleType: e.target.value })}
            >
              <option value="">All Types</option>
              <option value="SEASONAL">Seasonal</option>
              <option value="VOLUME">Volume</option>
              <option value="EARLY_BIRD">Early Bird</option>
              <option value="PACKAGE">Package</option>
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <div className={styles.loading}>Loading pricing data...</div>
      ) : (
        <>
          {activeTab === 'currencies' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Currency Exchange Rates</h2>
                <button onClick={() => setShowCurrencyModal(true)} className={styles.addButton}>
                  + Add Currency
                </button>
              </div>
              <div className={styles.currencyGrid}>
                {currencyRates.map((rate) => (
                  <div key={rate.id} className={styles.currencyCard}>
                    <div className={styles.cardHeader}>
                      <div className={styles.currencySymbol}>{rate.currency}</div>
                      <span className={`${styles.statusBadge} ${rate.isActive ? styles.active : styles.inactive}`}>
                        {rate.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.rateInfo}>
                        <div className={styles.rateLabel}>Rate to USD</div>
                        <div className={styles.rateValue}>1 {rate.currency} = ${rate.rateToUSD.toFixed(4)}</div>
                      </div>
                      <div className={styles.lastUpdated}>
                        Last updated: {new Date(rate.lastUpdated).toLocaleString()}
                      </div>
                    </div>
                    <div className={styles.cardActions}>
                      <button
                        onClick={() => toggleActive('currency', rate.id, rate.isActive)}
                        className={styles.toggleButton}
                      >
                        {rate.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => {
                          setEditingItem(rate);
                          setShowCurrencyModal(true);
                        }}
                        className={styles.editButton}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {currencyRates.length === 0 && (
                <div className={styles.empty}>No currency rates found</div>
              )}
            </div>
          )}

          {activeTab === 'rules' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Pricing Rules</h2>
                <button onClick={() => setShowRuleModal(true)} className={styles.addButton}>
                  + Add Rule
                </button>
              </div>
              <div className={styles.rulesTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Rule Name</th>
                      <th>Type</th>
                      <th>Hospital</th>
                      <th>Details</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricingRules.map((rule) => (
                      <tr key={rule.id}>
                        <td>
                          <div className={styles.ruleName}>{rule.name}</div>
                          {rule.description && (
                            <div className={styles.ruleDescription}>{rule.description}</div>
                          )}
                        </td>
                        <td>
                          <span className={styles.typeBadge}>{rule.ruleType}</span>
                        </td>
                        <td>{rule.hospital?.name || 'All Hospitals'}</td>
                        <td>
                          {rule.discountPercent && (
                            <div className={styles.discount}>-{rule.discountPercent}% discount</div>
                          )}
                          {rule.seasonStart && rule.seasonEnd && (
                            <div className={styles.season}>
                              {new Date(rule.seasonStart).toLocaleDateString()} - {new Date(rule.seasonEnd).toLocaleDateString()}
                            </div>
                          )}
                          {rule.minPrice && rule.maxPrice && (
                            <div className={styles.priceRange}>
                              ${rule.minPrice.toLocaleString()} - ${rule.maxPrice.toLocaleString()}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className={`${styles.statusBadge} ${rule.isActive ? styles.active : styles.inactive}`}>
                            {rule.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionButtons}>
                            <button
                              onClick={() => toggleActive('rule', rule.id, rule.isActive)}
                              className={styles.toggleButton}
                            >
                              {rule.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => {
                                setEditingItem(rule);
                                setShowRuleModal(true);
                              }}
                              className={styles.editButton}
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {pricingRules.length === 0 && (
                  <div className={styles.empty}>No pricing rules found</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'geo' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Geographic Pricing</h2>
                <button onClick={() => setShowGeoModal(true)} className={styles.addButton}>
                  + Add Geo Pricing
                </button>
              </div>
              <div className={styles.geoTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Country</th>
                      <th>Currency</th>
                      <th>Price Adjustment</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {geoPricing.map((geo) => (
                      <tr key={geo.id}>
                        <td>
                          <div className={styles.countryName}>
                            <span className={styles.flagIcon}>🌍</span>
                            {geo.country}
                          </div>
                        </td>
                        <td>{geo.currency}</td>
                        <td>
                          <span className={geo.priceAdjustment >= 0 ? styles.increase : styles.decrease}>
                            {geo.priceAdjustment >= 0 ? '+' : ''}{geo.priceAdjustment}%
                          </span>
                        </td>
                        <td>
                          <span className={`${styles.statusBadge} ${geo.isActive ? styles.active : styles.inactive}`}>
                            {geo.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionButtons}>
                            <button
                              onClick={() => toggleActive('geo', geo.id, geo.isActive)}
                              className={styles.toggleButton}
                            >
                              {geo.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => {
                                setEditingItem(geo);
                                setShowGeoModal(true);
                              }}
                              className={styles.editButton}
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {geoPricing.length === 0 && (
                  <div className={styles.empty}>No geo pricing rules found</div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

