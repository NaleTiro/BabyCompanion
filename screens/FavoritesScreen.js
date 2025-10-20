import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

export default function FavoritesScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('products');
  
  const favoriteProducts = [
    { id: 1, name: 'Organic Baby Formula', price: '$24.99', image: 'https://via.placeholder.com/100', category: 'Feeding', rating: 4.8 },
    { id: 2, name: 'Soft Cotton Onesies', price: '$18.99', image: 'https://via.placeholder.com/100', category: 'Clothing', rating: 4.9 },
    { id: 3, name: 'Musical Mobile', price: '$39.99', image: 'https://via.placeholder.com/100', category: 'Toys', rating: 4.7 },
    { id: 4, name: 'Baby Monitor', price: '$89.99', image: 'https://via.placeholder.com/100', category: 'Safety', rating: 4.6 },
  ];

  const favoriteArticles = [
    { id: 1, title: 'Sleep Training Guide', subtitle: 'Gentle methods for better sleep', category: 'Sleep', readTime: '5 min', image: 'https://via.placeholder.com/100' },
    { id: 2, title: 'Feeding Schedule Tips', subtitle: 'Creating healthy eating habits', category: 'Feeding', readTime: '3 min', image: 'https://via.placeholder.com/100' },
    { id: 3, title: 'Baby Development Milestones', subtitle: 'What to expect in first year', category: 'Development', readTime: '8 min', image: 'https://via.placeholder.com/100' },
  ];

  const favoriteTips = [
    { id: 1, title: 'Soothing Crying Baby', tip: 'Try the 5 S\'s: Swaddling, Side position, Shushing, Swinging, and Sucking', category: 'Comfort' },
    { id: 2, title: 'Tummy Time Benefits', tip: 'Start with 3-5 minutes, 2-3 times a day to strengthen neck and shoulder muscles', category: 'Development' },
    { id: 3, title: 'Safe Sleep Environment', tip: 'Always place baby on their back in a crib with firm mattress and no loose bedding', category: 'Safety' },
    { id: 4, title: 'Bonding Activities', tip: 'Sing, read, or simply talk to your baby during diaper changes and feeding time', category: 'Bonding' },
  ];

  const renderProducts = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {favoriteProducts.map((product) => (
        <BlurView key={product.id} intensity={10} style={styles.productCard}>
          <View style={styles.productImage}>
            <Ionicons name="cube-outline" size={40} color="#4A4A8A" />
          </View>
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productCategory}>{product.category}</Text>
            <View style={styles.productRating}>
              <Ionicons name="star" size={14} color="#FFD700" />
              <Text style={styles.ratingText}>{product.rating}</Text>
            </View>
          </View>
          <View style={styles.productActions}>
            <Text style={styles.productPrice}>{product.price}</Text>
            <TouchableOpacity style={styles.removeButton}>
              <Ionicons name="heart" size={20} color="#FF4757" />
            </TouchableOpacity>
          </View>
        </BlurView>
      ))}
    </ScrollView>
  );

  const renderArticles = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {favoriteArticles.map((article) => (
        <BlurView key={article.id} intensity={10} style={styles.articleCard}>
          <View style={styles.articleImage}>
            <Ionicons name="document-text-outline" size={30} color="#4A4A8A" />
          </View>
          <View style={styles.articleInfo}>
            <Text style={styles.articleTitle}>{article.title}</Text>
            <Text style={styles.articleSubtitle}>{article.subtitle}</Text>
            <View style={styles.articleMeta}>
              <Text style={styles.articleCategory}>{article.category}</Text>
              <Text style={styles.readTime}>{article.readTime} read</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.removeButton}>
            <Ionicons name="bookmark" size={20} color="#4A4A8A" />
          </TouchableOpacity>
        </BlurView>
      ))}
    </ScrollView>
  );

  const renderTips = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      {favoriteTips.map((tipItem) => (
        <BlurView key={tipItem.id} intensity={10} style={styles.tipCard}>
          <View style={styles.tipHeader}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb-outline" size={20} color="#4A4A8A" />
            </View>
            <View style={styles.tipInfo}>
              <Text style={styles.tipTitle}>{tipItem.title}</Text>
              <Text style={styles.tipCategory}>{tipItem.category}</Text>
            </View>
            <TouchableOpacity style={styles.removeButton}>
              <Ionicons name="heart" size={20} color="#FF4757" />
            </TouchableOpacity>
          </View>
          <Text style={styles.tipText}>{tipItem.tip}</Text>
        </BlurView>
      ))}
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#f8f9fa', '#e9ecef']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Favorites</Text>
          <TouchableOpacity style={styles.searchButton}>
            <Ionicons name="search" size={20} color="#4A4A8A" />
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <BlurView intensity={15} style={styles.tabWrapper}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'products' && styles.activeTab]}
              onPress={() => setActiveTab('products')}
            >
              <Ionicons 
                name="cube-outline" 
                size={20} 
                color={activeTab === 'products' ? '#FFF' : '#4A4A8A'} 
              />
              <Text style={[styles.tabText, activeTab === 'products' && styles.activeTabText]}>
                Products
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'articles' && styles.activeTab]}
              onPress={() => setActiveTab('articles')}
            >
              <Ionicons 
                name="document-text-outline" 
                size={20} 
                color={activeTab === 'articles' ? '#FFF' : '#4A4A8A'} 
              />
              <Text style={[styles.tabText, activeTab === 'articles' && styles.activeTabText]}>
                Articles
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'tips' && styles.activeTab]}
              onPress={() => setActiveTab('tips')}
            >
              <Ionicons 
                name="bulb-outline" 
                size={20} 
                color={activeTab === 'tips' ? '#FFF' : '#4A4A8A'} 
              />
              <Text style={[styles.tabText, activeTab === 'tips' && styles.activeTabText]}>
                Tips
              </Text>
            </TouchableOpacity>
          </BlurView>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === 'products' && renderProducts()}
          {activeTab === 'articles' && renderArticles()}
          {activeTab === 'tips' && renderTips()}
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tabWrapper: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 15,
    padding: 5,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#4A4A8A',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A4A8A',
    marginLeft: 8,
  },
  activeTabText: {
    color: '#FFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  productCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  productRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  productActions: {
    alignItems: 'flex-end',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A4A8A',
    marginBottom: 8,
  },
  removeButton: {
    padding: 5,
  },
  articleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  articleImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  articleInfo: {
    flex: 1,
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  articleSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  articleCategory: {
    fontSize: 12,
    color: '#4A4A8A',
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 8,
  },
  readTime: {
    fontSize: 12,
    color: '#999',
  },
  tipCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    overflow: 'hidden',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  tipInfo: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  tipCategory: {
    fontSize: 12,
    color: '#4A4A8A',
    backgroundColor: 'rgba(74, 74, 138, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});