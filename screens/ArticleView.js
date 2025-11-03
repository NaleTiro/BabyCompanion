import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../auth/superbase';

export default function ArticleView({ navigation, route }) {
  const { article } = route.params;
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(article.likes_count || 0);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    getUser();
    checkIfLiked();
    fetchComments();
    
    // Subscribe to real-time updates
    const likesSubscription = supabase
      .channel('article_likes_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'article_likes', filter: `article_id=eq.${article.id}` },
        () => {
          checkIfLiked();
          updateLikesCount();
        }
      )
      .subscribe();

    const commentsSubscription = supabase
      .channel('article_comments_changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'article_comments', filter: `article_id=eq.${article.id}` },
        () => {
          fetchComments();
        }
      )
      .subscribe();

    return () => {
      likesSubscription.unsubscribe();
      commentsSubscription.unsubscribe();
    };
  }, []);

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const updateLikesCount = async () => {
    const { data } = await supabase
      .from('articles')
      .select('likes_count')
      .eq('id', article.id)
      .single();
    
    if (data) {
      setLikesCount(data.likes_count);
    }
  };

  const checkIfLiked = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('article_likes')
      .select('id')
      .eq('article_id', article.id)
      .eq('user_id', user.id)
      .single();

    setIsLiked(!!data);
  };

  const toggleLike = async () => {
    if (!user) {
      Alert.alert('Please login', 'You need to be logged in to like articles');
      return;
    }

    try {
      if (isLiked) {
        // Unlike
        await supabase
          .from('article_likes')
          .delete()
          .eq('article_id', article.id)
          .eq('user_id', user.id);
        
        setIsLiked(false);
        setLikesCount(prev => Math.max(0, prev - 1));
      } else {
        // Like
        await supabase
          .from('article_likes')
          .insert({
            article_id: article.id,
            user_id: user.id
          });
        
        setIsLiked(true);
        setLikesCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      Alert.alert('Error', 'Failed to update like');
    }
  };

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('article_comments')
        .select(`
          id,
          comment,
          created_at,
          user_id
        `)
        .eq('article_id', article.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const addComment = async () => {
    if (!user) {
      Alert.alert('Please login', 'You need to be logged in to comment');
      return;
    }

    if (!newComment.trim()) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('article_comments')
        .insert({
          article_id: article.id,
          user_id: user.id,
          comment: newComment.trim()
        });

      if (error) throw error;

      setNewComment('');
      fetchComments();
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <LinearGradient
        colors={['#E8B17F', '#D4A574']}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Article</Text>
        <TouchableOpacity style={styles.shareButton}>
          <MaterialCommunityIcons name="share-variant" size={24} color="#FFF" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Article Header */}
        <View style={styles.articleHeader}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{article.category}</Text>
          </View>
          
          <Text style={styles.articleTitle}>{article.title}</Text>
          
          <View style={styles.authorSection}>
            <View style={styles.authorAvatar}>
              <MaterialCommunityIcons name="account-circle" size={45} color="#E8B17F" />
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{article.author}</Text>
              <Text style={styles.authorRole}>{article.author_role}</Text>
            </View>
          </View>

          <View style={styles.metaInfo}>
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name="calendar" size={16} color="#666" />
              <Text style={styles.metaText}>{article.date}</Text>
            </View>
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name="clock-outline" size={16} color="#666" />
              <Text style={styles.metaText}>{article.readTime}</Text>
            </View>
          </View>
        </View>

        {/* Like and Comment Bar */}
        <View style={styles.interactionBar}>
          <TouchableOpacity 
            style={[styles.likeButton, isLiked && styles.likeButtonActive]}
            onPress={toggleLike}
          >
            <MaterialCommunityIcons 
              name={isLiked ? "heart" : "heart-outline"} 
              size={24} 
              color={isLiked ? "#FF6B9D" : "#666"} 
            />
            <Text style={[styles.likeText, isLiked && styles.likeTextActive]}>
              {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
            </Text>
          </TouchableOpacity>

          <View style={styles.commentCount}>
            <MaterialCommunityIcons name="comment-outline" size={24} color="#666" />
            <Text style={styles.commentCountText}>
              {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
            </Text>
          </View>
        </View>

        {/* Article Content */}
        <View style={styles.articleContent}>
          <Text style={styles.contentText}>{article.full_content || article.summary}</Text>
        </View>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={styles.commentsTitle}>
            Comments ({comments.length})
          </Text>

          {comments.map((comment) => (
            <View key={comment.id} style={styles.commentCard}>
              <View style={styles.commentHeader}>
                <MaterialCommunityIcons name="account-circle" size={35} color="#E8B17F" />
                <View style={styles.commentInfo}>
                  <Text style={styles.commentAuthor}>User</Text>
                  <Text style={styles.commentDate}>{formatDate(comment.created_at)}</Text>
                </View>
              </View>
              <Text style={styles.commentText}>{comment.comment}</Text>
            </View>
          ))}

          {comments.length === 0 && (
            <View style={styles.noComments}>
              <MaterialCommunityIcons name="comment-off-outline" size={50} color="#CCC" />
              <Text style={styles.noCommentsText}>No comments yet</Text>
              <Text style={styles.noCommentsSubtext}>Be the first to share your thoughts!</Text>
            </View>
          )}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Comment Input */}
      <View style={styles.commentInputContainer}>
        <TextInput
          style={styles.commentInput}
          placeholder="Add a comment..."
          value={newComment}
          onChangeText={setNewComment}
          placeholderTextColor="#999"
          multiline
        />
        <TouchableOpacity 
          style={[styles.sendButton, (!newComment.trim() || loading) && styles.sendButtonDisabled]}
          onPress={addComment}
          disabled={!newComment.trim() || loading}
        >
          <LinearGradient
            colors={newComment.trim() && !loading ? ['#E8B17F', '#D4A574'] : ['#E0E0E0', '#E0E0E0']}
            style={styles.sendButtonGradient}
          >
            <MaterialCommunityIcons name="send" size={20} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  shareButton: {
    padding: 5,
  },
  content: {
    flex: 1,
  },
  articleHeader: {
    backgroundColor: '#FFF',
    padding: 20,
    marginBottom: 2,
  },
  categoryBadge: {
    backgroundColor: '#E8B17F',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    alignSelf: 'flex-start',
    marginBottom: 15,
  },
  categoryBadgeText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  articleTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    lineHeight: 34,
  },
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  authorAvatar: {
    marginRight: 12,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  authorRole: {
    fontSize: 14,
    color: '#999',
    marginTop: 2,
  },
  metaInfo: {
    flexDirection: 'row',
    gap: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
  },
  interactionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginBottom: 2,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  likeButtonActive: {
    borderColor: '#FF6B9D',
    backgroundColor: '#FFF5F8',
  },
  likeText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  likeTextActive: {
    color: '#FF6B9D',
  },
  commentCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentCountText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
  },
  articleContent: {
    backgroundColor: '#FFF',
    padding: 20,
    marginBottom: 2,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 26,
    color: '#333',
  },
  commentsSection: {
    backgroundColor: '#FFF',
    padding: 20,
    marginTop: 10,
  },
  commentsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  commentCard: {
    backgroundColor: '#F8F8F8',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  commentInfo: {
    marginLeft: 10,
    flex: 1,
  },
  commentAuthor: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  commentDate: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  commentText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
  },
  noComments: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noCommentsText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 15,
  },
  noCommentsSubtext: {
    fontSize: 14,
    color: '#BBB',
    marginTop: 5,
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#F8F8F8',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: {
    width: 40,
    height: 40,
  },
  sendButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  bottomPadding: {
    height: 20,
  },
});
