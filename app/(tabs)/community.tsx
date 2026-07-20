import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, Image, TouchableOpacity } from 'react-native';
import { initialPosts, Post } from '../../data/mockData';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '@/components/useColorScheme';

export default function CommunityScreen() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const handleLike = (id: string) => {
    setPosts(posts.map(post => post.id === id ? { ...post, likes: post.likes + 1 } : post));
  };

  const handleUpvote = (id: string) => {
    setPosts(posts.map(post => post.id === id ? { ...post, upvotes: post.upvotes + 1 } : post));
  };

  const handleDownvote = (id: string) => {
    setPosts(posts.map(post => post.id === id ? { ...post, downvotes: post.downvotes + 1 } : post));
  };

  const renderPost = ({ item }: { item: Post }) => (
    <View style={[styles.postCard, isDark ? styles.darkCard : styles.lightCard]}>
      {/* Header */}
      <View style={styles.postHeader}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View>
          <Text style={[styles.authorName, isDark && styles.darkText]}>{item.author}</Text>
          <Text style={styles.timeAgo}>{item.timeAgo}</Text>
        </View>
      </View>

      {/* Content */}
      <Text style={[styles.postContent, isDark && styles.darkText]}>{item.content}</Text>
      {item.image && (
        <Image source={{ uri: item.image }} style={styles.postImage} resizeMode="cover" />
      )}

      {/* Actions */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleLike(item.id)}>
          <Ionicons name="heart-outline" size={24} color={isDark ? '#E0E0E0' : '#333'} />
          <Text style={[styles.actionText, isDark && styles.darkText]}>{item.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={22} color={isDark ? '#E0E0E0' : '#333'} />
          <Text style={[styles.actionText, isDark && styles.darkText]}>{item.comments}</Text>
        </TouchableOpacity>

        <View style={styles.voteGroup}>
          <TouchableOpacity onPress={() => handleUpvote(item.id)} style={styles.voteBtn}>
            <Ionicons name="arrow-up-circle-outline" size={26} color="#4CAF50" />
            <Text style={[styles.actionText, isDark && styles.darkText]}>{item.upvotes}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDownvote(item.id)} style={styles.voteBtn}>
            <Ionicons name="arrow-down-circle-outline" size={26} color="#F44336" />
            <Text style={[styles.actionText, isDark && styles.darkText]}>{item.downvotes}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, isDark ? styles.darkContainer : styles.lightContainer]}>
      <Text style={[styles.header, isDark && styles.darkText]}>Community Board</Text>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab}>
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  lightContainer: {
    backgroundColor: '#F5F5F5',
  },
  darkContainer: {
    backgroundColor: '#121212',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginTop: 60,
    marginBottom: 10,
  },
  listContent: {
    padding: 15,
    paddingBottom: 100, // For FAB
  },
  postCard: {
    borderRadius: 20,
    marginBottom: 20,
    padding: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  lightCard: {
    backgroundColor: 'white',
  },
  darkCard: {
    backgroundColor: '#1E1E1E',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  authorName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  darkText: {
    color: '#E0E0E0',
  },
  timeAgo: {
    fontSize: 12,
    color: '#888',
  },
  postContent: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 15,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 15,
    marginBottom: 15,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    marginLeft: 5,
    fontSize: 14,
    fontWeight: '600',
  },
  voteGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  voteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 15,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF8A65',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  }
});
