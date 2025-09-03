import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/colors';
import MarketDataService from '../services/MarketDataService';

const CropPriceCard = ({ cropName, location, t }) => {
  const [priceData, setPriceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPriceData();
  }, [cropName, location]);

  const fetchPriceData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Extract state from location if available
      const state = location ? location.split(',').pop()?.trim() : '';
      
      const result = await MarketDataService.fetchRealtimeCommodityPrice(cropName, { 
        state, 
        limit: 50 
      });

      if (result.success) {
        setPriceData(result);
      } else {
        // Handle specific API key error
        if (result.error && result.error.includes('DATA_GOV_API_KEY missing')) {
          setError('Market data API not configured');
        } else {
          setError(result.error || 'Failed to fetch price data');
        }
      }
    } catch (err) {
      console.error('Price fetch error:', err);
      setError(err.message || 'Failed to fetch price data');
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (change) => {
    if (!change) return 'remove';
    return change > 0 ? 'trending-up' : change < 0 ? 'trending-down' : 'remove';
  };

  const getTrendColor = (change) => {
    if (!change) return colors.textSecondary;
    return change > 0 ? colors.success : change < 0 ? colors.danger : colors.textSecondary;
  };

  const formatPrice = (price) => {
    if (!price) return 'N/A';
    return `₹${Math.round(price)}`;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="pricetag" size={16} color={colors.primary} />
          <Text style={styles.title}>{t('marketPricesShort') || 'Market Prices'}</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>{t('loading') || 'Loading prices...'}</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="pricetag" size={16} color={colors.primary} />
          <Text style={styles.title}>{t('marketPricesShort') || 'Market Prices'}</Text>
          <TouchableOpacity onPress={fetchPriceData} style={styles.refreshButton}>
            <Ionicons name="refresh" size={14} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={20} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </View>
    );
  }

  if (!priceData || !priceData.current) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="pricetag" size={16} color={colors.primary} />
          <Text style={styles.title}>{t('marketPricesShort') || 'Market Prices'}</Text>
        </View>
        <Text style={styles.noDataText}>No price data available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="pricetag" size={16} color={colors.primary} />
        <Text style={styles.title}>{t('marketPricesShort') || 'Market Prices'}</Text>
        <TouchableOpacity onPress={fetchPriceData} style={styles.refreshButton}>
          <Ionicons name="refresh" size={14} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.priceContent}>
        {/* Main Price Display */}
        <View style={styles.mainPriceRow}>
          <View style={styles.priceInfo}>
            <Text style={styles.averagePrice}>{formatPrice(priceData.current.average)}</Text>
            <Text style={styles.priceLabel}>Average Price</Text>
          </View>
          <View style={styles.confidenceBadge}>
            <Text style={[styles.confidenceText, { 
              color: priceData.confidence === 'high' ? colors.success : 
                     priceData.confidence === 'medium' ? colors.warning : colors.danger 
            }]}>
              {priceData.confidence?.toUpperCase() || 'LOW'}
            </Text>
          </View>
        </View>

        {/* Price Range */}
        <View style={styles.rangeRow}>
          <View style={styles.rangeItem}>
            <Text style={styles.rangeValue}>{formatPrice(priceData.current.min)}</Text>
            <Text style={styles.rangeLabel}>Min</Text>
          </View>
          <View style={styles.rangeSeparator} />
          <View style={styles.rangeItem}>
            <Text style={styles.rangeValue}>{formatPrice(priceData.current.max)}</Text>
            <Text style={styles.rangeLabel}>Max</Text>
          </View>
        </View>

        {/* Market Info */}
        <View style={styles.marketInfo}>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={12} color={colors.textSecondary} />
            <Text style={styles.infoText}>{priceData.date || 'Recent'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location" size={12} color={colors.textSecondary} />
            <Text style={styles.infoText}>{priceData.marketCount || 0} markets</Text>
          </View>
        </View>

        {/* Source */}
        <Text style={styles.sourceText}>
          Source: {priceData.source || 'Market Data'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(45, 106, 79, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: 6,
    flex: 1,
  },
  refreshButton: {
    padding: 4,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  loadingText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  errorText: {
    fontSize: 11,
    color: colors.danger,
    marginLeft: 8,
    flex: 1,
  },
  noDataText: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 8,
  },
  priceContent: {
    gap: 8,
  },
  mainPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceInfo: {
    flex: 1,
  },
  averagePrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  priceLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  confidenceBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 10,
    fontWeight: '600',
  },
  rangeRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 8,
    padding: 8,
  },
  rangeItem: {
    flex: 1,
    alignItems: 'center',
  },
  rangeSeparator: {
    width: 1,
    backgroundColor: 'rgba(45, 106, 79, 0.2)',
    marginHorizontal: 8,
  },
  rangeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  rangeLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  marketInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  sourceText: {
    fontSize: 10,
    color: colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default CropPriceCard;