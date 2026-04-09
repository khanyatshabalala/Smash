// Mock data for Smash platform
import type { User, Post, Comment, Notification, Conversation, Message, DiscoverProfile } from '../types';

export const currentUser: User = {
  id: 'user-1',
  name: 'Khanya',
  surname: 'Mgebisa',
  email: 'khanya.mgebisa@email.com',
  cellNumber: '+1234567890',
  dateOfBirth: '1995-06-15',
  gender: 'Male',
  bio: '🎨 Digital creator | 📸 Photography enthusiast | ☕ Coffee lover',
  location: 'San Francisco, CA',
  education: 'Stanford University',
  workplace: 'Creative Studio'
};

export const mockUsers: User[] = [
  {
    id: 'user-2',
    name: 'Zanele',
    surname: 'Dyoyi',
    email: 'zanele.dyoyi@email.com',
    cellNumber: '+1234567891',
    dateOfBirth: '1998-03-22',
    gender: 'Female',
    bio: 'Travel blogger ✈️ | Foodie 🍕',
  },
  {
    id: 'user-3',
    name: 'Jamie',
    surname: 'Chen',
    email: 'jamie.chen@email.com',
    cellNumber: '+1234567892',
    dateOfBirth: '1997-11-08',
    gender: 'Male',
    bio: 'Tech enthusiast | Gamer 🎮',
  },
  {
    id: 'user-4',
    name: 'Taylor',
    surname: 'Brown',
    cellNumber: '+1234567893',
    dateOfBirth: '1996-01-30',
    gender: 'Non-binary',
    bio: 'Music producer 🎵',
  },
  {
    id: 'user-5',
    name: 'Faith',
    surname: 'Makubalo',
    email: 'faith.makubalo@email.com',
    cellNumber: '+1234567894',
    dateOfBirth: '1999-07-12',
    gender: 'Female',
    bio: 'Fitness trainer 💪',
  }
];

// Define comprehensive comments with threading, reactions, and voice notes
const sampleComments: Comment[] = [
  {
    id: 'comment-1',
    postId: 'post-1',
    userId: 'user-2',
    user: mockUsers[0],
    type: 'text',
    content: 'This is amazing! Love your work 🔥',
    timestamp: '2025-10-23T10:45:00Z',
    likes: ['user-1', 'user-3', 'user-4'],
    replies: [
      {
        id: 'reply-1',
        postId: 'post-1',
        userId: 'user-1',
        user: currentUser,
        type: 'text',
        content: 'Thank you so much! 💙',
        timestamp: '2025-10-23T11:00:00Z',
        likes: ['user-2'],
        replies: []
      },
      {
        id: 'reply-2',
        postId: 'post-1',
        userId: 'user-3',
        user: mockUsers[1],
        type: 'voice',
        mediaUrl: 'voice-note-1',
        timestamp: '2025-10-23T11:05:00Z',
        likes: ['user-1', 'user-2'],
        replies: []
      }
    ]
  },
  {
    id: 'comment-2',
    postId: 'post-1',
    userId: 'user-4',
    user: mockUsers[2],
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    caption: 'Reminds me of this shot I took!',
    timestamp: '2025-10-23T11:15:00Z',
    likes: ['user-1', 'user-2', 'user-3', 'user-5'],
    replies: [
      {
        id: 'reply-3',
        postId: 'post-1',
        userId: 'user-1',
        user: currentUser,
        type: 'text',
        content: 'Wow that\'s stunning! 😍',
        timestamp: '2025-10-23T11:20:00Z',
        likes: ['user-4'],
        replies: []
      }
    ]
  },
  {
    id: 'comment-3',
    postId: 'post-2',
    userId: 'user-1',
    user: currentUser,
    type: 'text',
    content: 'Stunning shot! 😍',
    timestamp: '2025-10-23T09:30:00Z',
    likes: ['user-2', 'user-3', 'user-5'],
    replies: []
  },
  {
    id: 'comment-4',
    postId: 'post-2',
    userId: 'user-3',
    user: mockUsers[1],
    type: 'voice',
    mediaUrl: 'voice-note-2',
    timestamp: '2025-10-23T09:45:00Z',
    likes: ['user-1', 'user-2'],
    replies: [
      {
        id: 'reply-4',
        postId: 'post-2',
        userId: 'user-2',
        user: mockUsers[0],
        type: 'text',
        content: 'Thanks for the voice note! ❤️',
        timestamp: '2025-10-23T10:00:00Z',
        likes: ['user-3'],
        replies: []
      }
    ]
  },
  {
    id: 'comment-5',
    postId: 'post-3',
    userId: 'user-1',
    user: currentUser,
    type: 'text',
    content: 'Yes! Can\'t wait! 🎮',
    timestamp: '2025-10-23T09:00:00Z',
    likes: ['user-3', 'user-4'],
    replies: [
      {
        id: 'reply-5',
        postId: 'post-3',
        userId: 'user-3',
        user: mockUsers[1],
        type: 'text',
        content: 'We should play together when it drops!',
        timestamp: '2025-10-23T09:15:00Z',
        likes: ['user-1'],
        replies: []
      }
    ]
  },
  {
    id: 'comment-6',
    postId: 'post-4',
    userId: 'user-1',
    user: currentUser,
    type: 'voice',
    mediaUrl: 'voice-note-3',
    timestamp: '2025-10-22T20:15:00Z',
    likes: ['user-4', 'user-2', 'user-3'],
    replies: [
      {
        id: 'reply-6',
        postId: 'post-4',
        userId: 'user-4',
        user: mockUsers[2],
        type: 'text',
        content: 'Thanks for the feedback! Really appreciate it 🙏',
        timestamp: '2025-10-22T20:30:00Z',
        likes: ['user-1'],
        replies: []
      }
    ]
  },
  {
    id: 'comment-7',
    postId: 'post-4',
    userId: 'user-5',
    user: mockUsers[3],
    type: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    caption: 'Here\'s my take on a similar beat!',
    timestamp: '2025-10-22T21:00:00Z',
    likes: ['user-1', 'user-4'],
    replies: []
  }
];

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    userId: 'user-1',
    user: currentUser,
    type: 'text',
    content: 'Just launched my new photography portfolio! Check it out and let me know what you think 📸✨',
    timestamp: '2025-10-23T10:30:00Z',
    privacy: 'public',
    likes: ['user-2', 'user-3', 'user-4'],
    comments: sampleComments.filter(c => c.postId === 'post-1'),
    shares: 2,
    isPinned: true
  },
  {
    id: 'post-2',
    userId: 'user-2',
    user: mockUsers[0],
    type: 'image-caption',
    caption: 'Golden hour at the beach 🌅 #travel #photography',
    mediaUrl: 'https://images.unsplash.com/photo-1647962431451-d0fdaf1cf21c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    timestamp: '2025-10-23T09:15:00Z',
    privacy: 'public',
    likes: ['user-1', 'user-3', 'user-5'],
    comments: sampleComments.filter(c => c.postId === 'post-2'),
    shares: 5
  },
  {
    id: 'post-3',
    userId: 'user-3',
    user: mockUsers[1],
    type: 'text',
    content: 'Anyone else excited for the new game release tomorrow? 🎮🔥',
    timestamp: '2025-10-23T08:45:00Z',
    privacy: 'public',
    likes: ['user-1', 'user-4'],
    comments: sampleComments.filter(c => c.postId === 'post-3'),
    shares: 1
  },
  {
    id: 'post-4',
    userId: 'user-4',
    user: mockUsers[2],
    type: 'video-caption',
    caption: 'Working on a new track 🎵 What do you think?',
    mediaUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    timestamp: '2025-10-22T20:00:00Z',
    privacy: 'friends',
    likes: ['user-1', 'user-2', 'user-3'],
    comments: sampleComments.filter(c => c.postId === 'post-4'),
    shares: 3
  }
];

export const mockComments: Comment[] = sampleComments;

export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    type: 'like',
    fromUser: mockUsers[0],
    timestamp: '2025-10-23T10:45:00Z',
    read: false,
    postId: 'post-1',
    message: 'liked your post'
  },
  {
    id: 'notif-2',
    type: 'comment',
    fromUser: mockUsers[1],
    timestamp: '2025-10-23T09:30:00Z',
    read: false,
    postId: 'post-2',
    message: 'commented on your post'
  },
  {
    id: 'notif-3',
    type: 'friend-request',
    fromUser: mockUsers[3],
    timestamp: '2025-10-23T08:00:00Z',
    read: true,
    message: 'sent you a friend request'
  },
  {
    id: 'notif-4',
    type: 'match',
    fromUser: mockUsers[2],
    timestamp: '2025-10-22T19:00:00Z',
    read: true,
    message: 'You matched with'
  },
  {
    id: 'notif-5',
    type: 'share',
    fromUser: mockUsers[0],
    timestamp: '2025-10-22T15:30:00Z',
    read: true,
    postId: 'post-1',
    message: 'shared your post'
  }
];

export const mockConversations: Conversation[] = [
  {
    id: 'conv-1',
    participants: [currentUser, mockUsers[0]],
    lastMessage: {
      id: 'msg-1',
      conversationId: 'conv-1',
      senderId: 'user-2',
      type: 'text',
      content: 'Hey! Did you see the photos I sent?',
      timestamp: '2025-10-23T11:00:00Z',
      reactions: []
    },
    unreadCount: 2
  },
  {
    id: 'conv-2',
    participants: [currentUser, mockUsers[1]],
    lastMessage: {
      id: 'msg-2',
      conversationId: 'conv-2',
      senderId: 'user-1',
      type: 'text',
      content: 'Sounds good! Talk later 👍',
      timestamp: '2025-10-23T09:15:00Z',
      reactions: []
    },
    unreadCount: 0
  }
];

export const mockMessages: Message[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'user-2',
    type: 'text',
    content: 'Hey! Did you see the photos I sent?',
    timestamp: '2025-10-23T11:00:00Z',
    reactions: []
  },
  {
    id: 'msg-2',
    conversationId: 'conv-1',
    senderId: 'user-2',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1725798451557-fc60db3eb6a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400',
    timestamp: '2025-10-23T10:50:00Z',
    reactions: [{ userId: 'user-1', emoji: '❤️' }]
  },
  {
    id: 'msg-3',
    conversationId: 'conv-1',
    senderId: 'user-1',
    type: 'text',
    content: 'Yes! They look amazing 😍',
    timestamp: '2025-10-23T10:45:00Z',
    reactions: []
  }
];

export const mockDiscoverProfiles: DiscoverProfile[] = [
  {
    user: mockUsers[3],
    status: 'none',
    mutualFriends: 3,
    distance: '2 miles away',
    interests: ['Music', 'Photography', 'Travel']
  },
  {
    user: {
      id: 'user-6',
      name: 'Jordan',
      surname: 'Lee',
      cellNumber: '+1234567895',
      dateOfBirth: '1997-09-20',
      gender: 'Male',
      bio: 'Adventure seeker 🏔️'
    },
    status: 'none',
    mutualFriends: 1,
    distance: '5 miles away',
    interests: ['Hiking', 'Photography', 'Fitness']
  },
  {
    user: {
      id: 'user-7',
      name: 'Casey',
      surname: 'Wilson',
      cellNumber: '+1234567896',
      dateOfBirth: '1998-12-05',
      gender: 'Female',
      bio: 'Artist & Designer 🎨'
    },
    status: 'none',
    mutualFriends: 5,
    distance: '1 mile away',
    interests: ['Art', 'Design', 'Coffee']
  }
];

export const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not-to-say', label: 'Prefer not to say' },
  { value: 'other', label: 'Other' }
];
