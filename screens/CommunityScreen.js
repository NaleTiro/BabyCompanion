import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function CommunityScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
      
        <View style={styles.header}>
          <TouchableOpacity>
            <Ionicons name="menu" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Community</Text>
          <TouchableOpacity>
            <Ionicons name="notifications" size={24} color="#333" />
          </TouchableOpacity>
        </View>

       
        <View style={styles.viewAllContainer}>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

       
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity style={styles.categoryItem}>
              <View style={[styles.categoryIcon, { backgroundColor: '#4A90E2' }]}>
                <Ionicons name="briefcase" size={24} color="white" />
              </View>
              <Text style={styles.categoryLabel}>Career</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.categoryItem}>
              <View style={[styles.categoryIcon, { backgroundColor: '#F5A623' }]}>
                <Ionicons name="restaurant" size={24} color="white" />
              </View>
              <Text style={styles.categoryLabel}>Feeding</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.categoryItem}>
              <View style={[styles.categoryIcon, { backgroundColor: '#7ED321' }]}>
                <Ionicons name="heart" size={24} color="white" />
              </View>
              <Text style={styles.categoryLabel}>New Parents</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.categoryItem}>
              <View style={[styles.categoryIcon, { backgroundColor: '#BD10E0' }]}>
                <Ionicons name="moon" size={24} color="white" />
              </View>
              <Text style={styles.categoryLabel}>Sleep</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.categoryItem}>
              <View style={[styles.categoryIcon, { backgroundColor: '#4A4A8A' }]}>
                <Text style={styles.levaText}>leva</Text>
              </View>
              <Text style={styles.categoryLabel}>Leva Updates</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

       
        <View style={styles.postCreationContainer}>
          <View style={styles.postCreationCard}>
            <View style={styles.postCreationHeader}>
              <View style={styles.userAvatar}>
                <Text style={styles.avatarText}>A</Text>
              </View>
              <TextInput
                style={styles.postInput}
                placeholder="Create a post or ask a question!"
                placeholderTextColor="#999"
              />
              <TouchableOpacity style={styles.sendButton}>
                <Ionicons name="send" size={20} color="#4A4A8A" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Posts"
              placeholderTextColor="#999"
            />
          </View>
        </View>

       
        <View style={styles.postsContainer}>
          <View style={styles.postCard}>
            <View style={styles.postHeader}>
              <View style={styles.postAvatar}>
                <Text style={styles.avatarText}>A</Text>
              </View>
              <View style={styles.postInfo}>
                <Text style={styles.postAuthor}>Anonymous</Text>
                <Text style={styles.postTime}>4 months ago in #Career</Text>
              </View>
              <TouchableOpacity>
                <Ionicons name="ellipsis-vertical" size={20} color="#999" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.postContent}>
              Hi everyone,{'\n\n'}
              I'm currently in my second trimester (due in early October!) and navigating the world of corporate maternity leave policies. I work in a mid-level senior role at a fairly large company, and I'm trying to get a better sense of what's typical these days for maternity leave for those of us in similar professional settings across the US.{'\n\n'}
              Policies seem to vary so much, and official HR documents can sometimes be a bit vague until you really dig in or officially declare!
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  viewAllContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  viewAllText: {
    color: '#4A4A8A',
    fontSize: 16,
    fontWeight: '600',
  },
  categoriesContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 20,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  levaText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  postCreationContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  postCreationCard: {
    backgroundColor: '#B19CD9',
    borderRadius: 15,
    padding: 15,
  },
  postCreationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  postInput: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    marginRight: 10,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  postsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  postCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  postAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  postInfo: {
    flex: 1,
  },
  postAuthor: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  postTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  postContent: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
});