import { useColorScheme } from '@/components/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// 1. Define what a Post looks like
type Post = {
  id: string;
  author: string;
  avatar: string;
  content: string;
  time: string;
  likes: number;
};

// 2. Initial Mock Data for the feed
const initialPosts: Post[] = [
  {
    id: '1',
    author: 'karissaGoh',
    avatar: 'https://i.pravatar.cc/150?u=charissa',
    content: 'Just refilled the feeder at Woodlands Zone 1! The cats were very hungry today. 🐱',
    time: '2 hours ago',
    likes: 12,
  },
  {
    id: '2',
    author: 'MustafaShafik',
    avatar: 'https://i.pravatar.cc/150?u=mustafa',
    content: 'Has anyone seen the ginger tabby near Feeder C recently? Usually he is always there waiting for food.',
    time: '5 hours ago',
    likes: 4,
  },
  {
    id: '3',
    author: 'BongSiKai',
    avatar: 'https://i.pravatar.cc/150?u=sikai',
    content: 'Feeder B is empty again! I just refilled it, but we need more volunteers to keep up with the demand.',
    time: '5 hours ago',
    likes: 4,
  },
  {
    id: '4',
    author: 'LordHaveMercy',
    avatar: 'https://i.pravatar.cc/150?u=javier',
    content: 'I have some extra bags of dry food to donate to the community. Let me know if any zones are running low!',
    time: '1 day ago',
    likes: 28,
  }
];

export default function NetworkScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';

  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');

  // 3. Logic to handle creating a new post
  const handleCreatePost = () => {
    if (newPostContent.trim() === '') return;

    const newPost: Post = {
      id: Date.now().toString(),
      author: 'HweiChong', // Sets you as the default logged-in author
      avatar: 'https://i.pravatar.cc/150?u=huizhong', 
      content: newPostContent.trim(),
      time: 'Just now',
      likes: 0,
    };

    // Add the new post to the very top of the list
    setPosts([newPost, ...posts]);
    
    // Reset and close the modal
    setNewPostContent('');
    setIsModalVisible(false);
  };

  // 4. How each individual post card looks
  const renderPost = ({ item }: { item: Post }) => (
    <View style={[styles.card, isDark ? styles.darkCard : styles.lightCard]}>
      <View style={styles.postHeader}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View style={styles.authorInfo}>
          <Text style={[styles.authorName, isDark && styles.darkText]}>{item.author}</Text>
          <Text style={styles.postTime}>{item.time}</Text>
        </View>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={20} color={isDark ? '#888' : '#aaa'} />
        </TouchableOpacity>
      </View>
      
      <Text style={[styles.postContent, isDark && styles.darkText]}>{item.content}</Text>
      
      <View style={styles.postFooter}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="heart-outline" size={20} color={isDark ? '#aaa' : '#666'} />
          <Text style={[styles.actionText, isDark && { color: '#aaa' }]}>{item.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={18} color={isDark ? '#aaa' : '#666'} />
          <Text style={[styles.actionText, isDark && { color: '#aaa' }]}>Reply</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, isDark ? { backgroundColor: '#121212' } : { backgroundColor: '#f5f5f5' }]}>
      
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isDark && styles.darkText]}>Community Network</Text>
      </View>

      {/* The Feed */}
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Action Button (+) */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => setIsModalVisible(true)}
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* Create Post Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        presentationStyle="pageSheet" // Gives it that nice iOS slide-up card look
        onRequestClose={() => setIsModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[styles.modalContainer, isDark ? { backgroundColor: '#1E1E1E' } : { backgroundColor: '#fff' }]}
        >
          <View style={[styles.modalHeader, isDark && { borderBottomColor: '#333' }]}>
            <TouchableOpacity onPress={() => setIsModalVisible(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, isDark && styles.darkText]}>New Post</Text>
            <TouchableOpacity 
              onPress={handleCreatePost}
              disabled={newPostContent.trim() === ''} // Disable if text is empty
            >
              <Text style={[
                styles.postButton, 
                newPostContent.trim() === '' && styles.postButtonDisabled
              ]}>
                Post
              </Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={[styles.input, isDark && styles.darkInput]}
            placeholder="Share an update with the community..."
            placeholderTextColor={isDark ? '#888' : '#999'}
            multiline
            autoFocus
            value={newPostContent}
            onChangeText={setNewPostContent}
          />
        </KeyboardAvoidingView>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  listContent: { paddingHorizontal: 16, paddingBottom: 100 }, // Extra padding at bottom so FAB doesn't block last post
  
  // Post Card Styles
  card: { padding: 16, borderRadius: 16, marginBottom: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3 },
  lightCard: { backgroundColor: 'white' },
  darkCard: { backgroundColor: '#1E1E1E' },
  darkText: { color: '#E0E0E0' },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 12, backgroundColor: '#eee' },
  authorInfo: { flex: 1 },
  authorName: { fontSize: 16, fontWeight: 'bold' },
  postTime: { fontSize: 12, color: '#888', marginTop: 2 },
  postContent: { fontSize: 15, lineHeight: 22, color: '#333', marginBottom: 16 },
  postFooter: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(150,150,150,0.1)', paddingTop: 12 },
  actionButton: { flexDirection: 'row', alignItems: 'center', marginRight: 24 },
  actionText: { marginLeft: 6, fontSize: 14, color: '#666', fontWeight: '500' },
  
  // Floating Action Button (FAB)
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#FF8A65',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },

  // Modal Styles
  modalContainer: { flex: 1 },
  modalHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: '#eee' 
  },
  cancelButton: { fontSize: 16, color: '#888' },
  modalTitle: { fontSize: 16, fontWeight: 'bold' },
  postButton: { fontSize: 16, fontWeight: 'bold', color: '#FF8A65' },
  postButtonDisabled: { color: '#FF8A6550' }, // Faded out when empty
  input: {
    flex: 1,
    padding: 20,
    fontSize: 18,
    textAlignVertical: 'top', // Ensures text starts at the top of the input on Android
    color: '#000',
  },
  darkInput: { color: '#E0E0E0' },
});