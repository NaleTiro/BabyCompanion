import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../auth/superbase';

export default function Articles({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = ['All', 'Newborn', 'Feeding', 'Sleep', 'Development', 'Health'];

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .order('published_at', { ascending: false });

      if (error) throw error;

      // Format dates for display
      const formattedArticles = (data || []).map(article => ({
        ...article,
        date: new Date(article.published_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        readTime: article.read_time
      }));

      setArticles(formattedArticles);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const sampleArticles = [
    {
      id: 1,
      title: "Understanding Your Newborn's Sleep Patterns",
      author: "Dr. Sarah Mitchell",
      role: "Pediatric Sleep Consultant",
      date: "October 20, 2025",
      readTime: "5 min read",
      category: "Sleep",
      image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400",
      summary: "Learn about normal newborn sleep cycles and how to establish healthy sleep habits from day one.",
      likes: 234,
    },
    {
      id: 2,
      title: "Breastfeeding Tips for First-Time Moms",
      author: "Emily Johnson, IBCLC",
      role: "Certified Lactation Consultant",
      date: "October 18, 2025",
      readTime: "7 min read",
      category: "Feeding",
      image: "https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=400",
      summary: "Expert advice on latching, positioning, and common breastfeeding challenges with practical solutions.",
      likes: 456,
    },
    {
      id: 3,
      title: "Baby's First Year: Milestone Checklist",
      author: "Dr. Michael Chen",
      role: "Developmental Pediatrician",
      date: "October 15, 2025",
      readTime: "10 min read",
      category: "Development",
      image: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=400",
      summary: "A comprehensive guide to tracking your baby's physical, cognitive, and social development milestones.",
      likes: 789,
    },
    {
      id: 4,
      title: "Introducing Solid Foods: A Step-by-Step Guide",
      author: "Rachel Green, RD",
      role: "Pediatric Nutritionist",
      date: "October 12, 2025",
      readTime: "8 min read",
      category: "Feeding",
      image: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400",
      summary: "When and how to start solids, best first foods, and tips for preventing allergies and choking.",
      likes: 567,
    },
    {
      id: 5,
      title: "Recognizing Common Baby Illnesses",
      author: "Dr. Lisa Thompson",
      role: "Family Physician",
      date: "October 10, 2025",
      readTime: "6 min read",
      category: "Health",
      image: "https://images.unsplash.com/photo-1584515933487-779824d29309?w=400",
      summary: "How to identify symptoms of common conditions like colds, colic, and when to call the doctor.",
      likes: 345,
    },
    {
      id: 6,
      title: "Creating a Safe Sleep Environment",
      author: "Dr. Amanda White",
      role: "Pediatrician & SIDS Researcher",
      date: "October 8, 2025",
      readTime: "5 min read",
      category: "Sleep",
      image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400",
      summary: "Evidence-based guidelines for reducing SIDS risk and ensuring your baby sleeps safely.",
      likes: 892,
    },
    {
      id: 7,
      title: "The Fourth Trimester: What to Expect",
      author: "Jennifer Martinez",
      role: "Postpartum Doula",
      date: "October 5, 2025",
      readTime: "9 min read",
      category: "Newborn",
      image: "https://images.unsplash.com/photo-1544239326-372d6f0e8b9f?w=400",
      summary: "Understanding your newborn's needs and adjusting to life with your baby in the first 12 weeks.",
      likes: 623,
    },
    {
      id: 8,
      title: "Baby Communication: Understanding Cries and Cues",
      author: "Dr. Patricia Davis",
      role: "Child Development Specialist",
      date: "October 3, 2025",
      readTime: "6 min read",
      category: "Development",
      image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400",
      summary: "Learn to decode your baby's different cries and early communication signals.",
      likes: 445,
    },
  ];

  // Use sample articles if database is empty
  const displayArticles = articles.length > 0 ? articles : sampleArticles;

  const filteredArticles = displayArticles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.author.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E8B17F" />
        <Text style={styles.loadingText}>Loading articles...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#E8B17F', '#D4A574']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.menuButton}>
            <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Articles & Tips</Text>
          <TouchableOpacity style={styles.bookmarkButton}>
            <MaterialCommunityIcons name="bookmark-multiple" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <MaterialCommunityIcons name="magnify" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search articles..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
        </View>
      </LinearGradient>

      {/* Categories */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.categoryChipActive
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text style={[
              styles.categoryText,
              selectedCategory === category && styles.categoryTextActive
            ]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Articles List */}
      <ScrollView 
        style={styles.articlesContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>
          {filteredArticles.length} Article{filteredArticles.length !== 1 ? 's' : ''} Available
        </Text>

        {filteredArticles.map((article) => (
          <TouchableOpacity 
            key={article.id} 
            style={styles.articleCard}
            onPress={() => navigation.navigate('ArticleView', { article })}
          >
            <Image 
              source={{ uri: article.image_url || article.image }} 
              style={styles.articleImage}
              defaultSource={require('../assets/icon.png')}
            />
            
            <View style={styles.articleContent}>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{article.category}</Text>
              </View>

              <Text style={styles.articleTitle} numberOfLines={2}>
                {article.title}
              </Text>

              <Text style={styles.articleSummary} numberOfLines={2}>
                {article.summary}
              </Text>

              <View style={styles.authorSection}>
                <View style={styles.authorAvatar}>
                  <MaterialCommunityIcons name="account-circle" size={40} color="#E8B17F" />
                </View>
                <View style={styles.authorInfo}>
                  <Text style={styles.authorName}>{article.author}</Text>
                  <Text style={styles.authorRole}>{article.author_role || article.role}</Text>
                </View>
              </View>

              <View style={styles.articleFooter}>
                <View style={styles.metaInfo}>
                  <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
                  <Text style={styles.metaText}>{article.readTime || article.read_time}</Text>
                  <MaterialCommunityIcons name="calendar" size={16} color="#666" style={styles.metaIcon} />
                  <Text style={styles.metaText}>{article.date}</Text>
                </View>
                <View style={styles.likeSection}>
                  <MaterialCommunityIcons name="heart" size={18} color="#FF6B9D" />
                  <Text style={styles.likeText}>{article.likes_count || article.likes || 0}</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  menuButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  bookmarkButton: {
    padding: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 15,
    paddingHorizontal: 15,
    marginTop: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#333',
  },
  categoriesContainer: {
    backgroundColor: '#FFF',
    maxHeight: 60,
  },
  categoriesContent: {
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  categoryChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 10,
  },
  categoryChipActive: {
    backgroundColor: '#E8B17F',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  articlesContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 10,
  },
  articleCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  articleImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#F0F0F0',
  },
  articleContent: {
    padding: 15,
  },
  categoryBadge: {
    backgroundColor: '#E8B17F',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  categoryBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  articleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    lineHeight: 26,
  },
  articleSummary: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  authorAvatar: {
    marginRight: 12,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  authorRole: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  articleFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    color: '#666',
    marginLeft: 5,
  },
  metaIcon: {
    marginLeft: 15,
  },
  likeSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 100,
  },
});
