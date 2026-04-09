import { useState } from 'react';
import { Send, Image, Video, Mic, Smile, ArrowLeft, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { toast } from 'sonner';
import { mockConversations, mockMessages, currentUser } from '../../lib/mockData';
import type { Conversation, Message } from '../../types';

export function Inbox() {
  const [conversations] = useState(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState(mockMessages);
  const [messageInput, setMessageInput] = useState('');

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: selectedConversation.id,
      senderId: currentUser.id,
      type: 'text',
      content: messageInput,
      timestamp: new Date().toISOString(),
      reactions: []
    };

    setMessages([...messages, newMessage]);
    setMessageInput('');
    toast.success('Message sent');
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const getOtherParticipant = (conversation: Conversation) => {
    return conversation.participants.find((p) => p.id !== currentUser.id);
  };

  const conversationMessages = selectedConversation
    ? messages.filter((m) => m.conversationId === selectedConversation.id)
    : [];

  return (
    <div className="h-[calc(100vh-4rem)]">
      <div className="max-w-6xl mx-auto h-full">
        <div className="flex h-full">
          {/* Conversations list */}
          <div
            className={`${
              selectedConversation ? 'hidden md:flex' : 'flex'
            } w-full md:w-96 border-r flex-col`}
          >
            <div className="p-4 border-b">
              <h2>Messages</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Only friends and matches can message you
              </p>
            </div>

            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="max-w-xs mx-auto space-y-4">
                    <div className="text-4xl">💬</div>
                    <h3>No messages yet</h3>
                    <p className="text-sm text-muted-foreground">
                      Start a conversation with your friends or matches!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="divide-y">
                  {conversations.map((conversation) => {
                    const otherUser = getOtherParticipant(conversation);
                    if (!otherUser) return null;

                    return (
                      <button
                        key={conversation.id}
                        onClick={() => setSelectedConversation(conversation)}
                        className={`w-full p-4 hover:bg-muted/50 transition-colors text-left ${
                          selectedConversation?.id === conversation.id ? 'bg-muted' : ''
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className="relative">
                            <Avatar className="h-12 w-12">
                              <AvatarFallback>
                                <User className="h-5 w-5" />
                              </AvatarFallback>
                            </Avatar>
                            {conversation.unreadCount > 0 && (
                              <Badge
                                variant="destructive"
                                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                              >
                                {conversation.unreadCount}
                              </Badge>
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="truncate">
                                {otherUser.name} {otherUser.surname}
                              </h4>
                              <span className="text-xs text-muted-foreground">
                                {formatTimestamp(conversation.lastMessage.timestamp)}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground truncate mt-1">
                              {conversation.lastMessage.content || 'Media message'}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Chat view */}
          <div
            className={`${
              selectedConversation ? 'flex' : 'hidden md:flex'
            } flex-1 flex-col`}
          >
            {selectedConversation ? (
              <>
                {/* Chat header */}
                <div className="p-4 border-b flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setSelectedConversation(null)}
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>

                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <h4>
                      {getOtherParticipant(selectedConversation)?.name}{' '}
                      {getOtherParticipant(selectedConversation)?.surname}
                    </h4>
                    <p className="text-xs text-muted-foreground">Active now</p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {conversationMessages.map((message) => {
                    const isOwn = message.senderId === currentUser.id;

                    return (
                      <div
                        key={message.id}
                        className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
                      >
                        {!isOwn && (
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              <User className="h-3 w-3" />
                            </AvatarFallback>
                          </Avatar>
                        )}

                        <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                          {message.type === 'text' ? (
                            <div
                              className={`rounded-2xl px-4 py-2 ${
                                isOwn
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                            </div>
                          ) : message.type === 'image' ? (
                            <div className="rounded-lg overflow-hidden">
                              <ImageWithFallback
                                src={message.mediaUrl!}
                                alt="Message image"
                                className="max-w-full"
                              />
                            </div>
                          ) : null}

                          {message.reactions.length > 0 && (
                            <div className="flex gap-1">
                              {message.reactions.map((reaction, i) => (
                                <span key={i} className="text-sm">
                                  {reaction.emoji}
                                </span>
                              ))}
                            </div>
                          )}

                          <span className="text-xs text-muted-foreground px-2">
                            {formatTimestamp(message.timestamp)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Message input */}
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon">
                      <Image className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Video className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Mic className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Smile className="h-5 w-5" />
                    </Button>

                    <Input
                      placeholder="Type a message..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1"
                    />

                    <Button onClick={handleSendMessage} size="icon">
                      <Send className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="max-w-sm text-center space-y-4">
                  <div className="text-6xl">💬</div>
                  <h3>Select a conversation</h3>
                  <p className="text-muted-foreground">
                    Choose a conversation from the list to start messaging.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
