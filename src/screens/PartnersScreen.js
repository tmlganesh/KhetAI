import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../styles/colors';
import { spacing } from '../styles/layout';

/**
 * Partners Screen
 * Displays curated list of agriculture technology and sustainability partners
 * Accessible from Settings tab
 */
export default function PartnersScreen({ navigation }) {
  
  const partners = [
    {
      id: 1,
      name: "SatSure",
      description: "Satellite analytics for precision agriculture and crop monitoring using AI-powered insights",
      category: "Satellite Analytics",
      website: "https://satsure.co",
      logo: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=100&h=100&fit=crop&crop=center",
      services: ["Crop Monitoring", "Yield Prediction", "Risk Assessment"],
      founded: "2017",
      location: "Bangalore, India"
    },
    {
      id: 2,
      name: "Vassar Labs",
      description: "Climate intelligence platform providing weather insights and agro-advisories for smart farming",
      category: "Climate Data",
      website: "https://vassarlabs.com",
      logo: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=100&h=100&fit=crop&crop=center",
      services: ["Weather Forecasting", "Climate Analytics", "Advisory Services"],
      founded: "2015",
      location: "Hyderabad, India"
    },
    {
      id: 3,
      name: "Agrimapic",
      description: "Remote sensing solutions for agricultural land monitoring and crop health assessment",
      category: "Remote Sensing",
      website: "https://agrimapic.com",
      logo: "https://images.unsplash.com/photo-1574276623083-5c0e69d4c9ef?w=100&h=100&fit=crop&crop=center",
      services: ["Land Mapping", "Crop Health Analysis", "Vegetation Index"],
      founded: "2019",
      location: "Pune, India"
    },
    {
      id: 4,
      name: "Digital Green",
      description: "Technology platform connecting farmers through digital extension and community networks",
      category: "Farmer Networks",
      website: "https://digitalgreen.org",
      logo: "https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=100&h=100&fit=crop&crop=center",
      services: ["Digital Extension", "Community Videos", "Farmer Training"],
      founded: "2006",
      location: "New Delhi, India"
    },
    {
      id: 5,
      name: "NABARD",
      description: "National Bank for Agriculture and Rural Development providing financial support and development",
      category: "Financing Support",
      website: "https://nabard.org",
      logo: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=100&h=100&fit=crop&crop=center",
      services: ["Agricultural Credit", "Rural Development", "Microfinance"],
      founded: "1982",
      location: "Mumbai, India"
    },
    {
      id: 6,
      name: "CropIn",
      description: "AI-powered farm management platform for precision agriculture and supply chain optimization",
      category: "Farm Management",
      website: "https://cropin.com",
      logo: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=100&h=100&fit=crop&crop=center",
      services: ["Farm Management", "Supply Chain", "AI Analytics"],
      founded: "2010",
      location: "Bangalore, India"
    },
    {
      id: 7,
      name: "AgroStar",
      description: "Digital platform for agricultural inputs, advisory, and farmer support services",
      category: "Digital Platform",
      website: "https://agrostar.in",
      logo: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=100&h=100&fit=crop&crop=center",
      services: ["Agricultural Inputs", "Advisory", "Farmer Support"],
      founded: "2013",
      location: "Pune, India"
    },
    {
      id: 8,
      name: "Fasal",
      description: "AI-powered IoT platform for precision horticulture and crop protection",
      category: "IoT & AI",
      website: "https://fasal.co",
      logo: "https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=100&h=100&fit=crop&crop=center",
      services: ["IoT Sensors", "Disease Prediction", "Precision Farming"],
      founded: "2018",
      location: "Bangalore, India"
    }
  ];

  const handlePartnerPress = async (partner) => {
    try {
      const supported = await Linking.canOpenURL(partner.website);
      if (supported) {
        await Linking.openURL(partner.website);
      } else {
        Alert.alert('Cannot open link', `Unable to open ${partner.website}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open website: ' + error.message);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Satellite Analytics': return 'satellite';
      case 'Climate Data': return 'cloud';
      case 'Remote Sensing': return 'globe';
      case 'Farmer Networks': return 'people';
      case 'Financing Support': return 'card';
      case 'Farm Management': return 'laptop';
      case 'Digital Platform': return 'phone-portrait';
      case 'IoT & AI': return 'hardware-chip';
      default: return 'business';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Satellite Analytics': '#2196F3',
      'Climate Data': '#4CAF50',
      'Remote Sensing': '#FF9800',
      'Farmer Networks': '#9C27B0',
      'Financing Support': '#F44336',
      'Farm Management': '#00BCD4',
      'Digital Platform': '#795548',
      'IoT & AI': '#607D8B'
    };
    return colors[category] || '#757575';
  };

  const renderPartnerCard = (partner) => (
    <TouchableOpacity
      key={partner.id}
      style={styles.partnerCard}
      onPress={() => handlePartnerPress(partner)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Image 
          source={{ uri: partner.logo }} 
          style={styles.partnerLogo}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.partnerName}>{partner.name}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(partner.category) }]}>
            <Ionicons 
              name={getCategoryIcon(partner.category)} 
              size={12} 
              color="#fff" 
              style={styles.categoryIcon}
            />
            <Text style={styles.categoryText}>{partner.category}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </View>

      <Text style={styles.partnerDescription}>{partner.description}</Text>

      <View style={styles.servicesContainer}>
        <Text style={styles.servicesLabel}>Services:</Text>
        <View style={styles.servicesTags}>
          {partner.services.map((service, index) => (
            <View key={index} style={styles.serviceTag}>
              <Text style={styles.serviceText}>{service}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.partnerDetails}>
        <View style={styles.detailItem}>
          <Ionicons name="calendar" size={14} color={colors.textSecondary} />
          <Text style={styles.detailText}>Founded {partner.founded}</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="location" size={14} color={colors.textSecondary} />
          <Text style={styles.detailText}>{partner.location}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.websiteText}>Visit Website</Text>
        <Ionicons name="open" size={16} color={colors.primary} />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Technology Partners</Text>
        <Text style={styles.subtitle}>Curated agriculture technology ecosystem</Text>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{partners.length}</Text>
            <Text style={styles.statLabel}>Partners</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{new Set(partners.map(p => p.category)).size}</Text>
            <Text style={styles.statLabel}>Categories</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>100%</Text>
            <Text style={styles.statLabel}>Verified</Text>
          </View>
        </View>

        <View style={styles.partnersGrid}>
          {partners.map(renderPartnerCard)}
        </View>

        <View style={styles.disclaimer}>
          <Ionicons name="information-circle" size={16} color={colors.textSecondary} />
          <Text style={styles.disclaimerText}>
            These partnerships represent the broader agriculture technology ecosystem. 
            Visit individual websites for detailed information about services and collaboration opportunities.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.cardBackground,
    padding: spacing.lg,
    paddingTop: spacing.xl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  partnersGrid: {
    gap: spacing.lg,
  },
  partnerCard: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  partnerLogo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  categoryIcon: {
    marginRight: 4,
  },
  categoryText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  partnerDescription: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  servicesContainer: {
    marginBottom: spacing.md,
  },
  servicesLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: 'bold',
    marginBottom: spacing.sm,
  },
  servicesTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  serviceTag: {
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  serviceText: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: '500',
  },
  partnerDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  websiteText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    marginRight: spacing.xs,
  },
  disclaimer: {
    flexDirection: 'row',
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.lg,
    alignItems: 'flex-start',
  },
  disclaimerText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
    marginLeft: spacing.sm,
    flex: 1,
  },
});
