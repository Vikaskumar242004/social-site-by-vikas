import { useEffect, useState } from 'react'
import { supabase, Message, Profile } from '../lib/supabase'

export function useChat() {
  const [conversations, setConversations] = useState<Profile[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [activeConversation, setActiveConversation] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchConversations()
    
    // Subscribe to new messages
    const subscription = supabase
      .channel('messages_changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const newMessage = payload.new as Message
        setMessages(prev => [...prev, newMessage])
      })
      .subscribe()

    return () => subscription.unsubscribe()
  }, [])

  const fetchConversations = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('messages')
      .select(`
        sender_id,
        receiver_id,
        sender:profiles!messages_sender_id_fkey(*),
        receiver:profiles!messages_receiver_id_fkey(*)
      `)
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)

    if (data) {
      const uniqueProfiles = new Map<string, Profile>()
      
      data.forEach(msg => {
        const otherUser = msg.sender_id === user.id ? msg.receiver : msg.sender
        if (otherUser && !uniqueProfiles.has(otherUser.id)) {
          uniqueProfiles.set(otherUser.id, otherUser)
        }
      })
      
      setConversations(Array.from(uniqueProfiles.values()))
    }
  }

  const fetchMessages = async (otherUserId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    setLoading(true)
    const { data } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(*),
        receiver:profiles!messages_receiver_id_fkey(*)
      `)
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
      .order('created_at', { ascending: true })

    setMessages(data || [])
    setActiveConversation(otherUserId)
    setLoading(false)

    // Mark messages as read
    await supabase
      .from('messages')
      .update({ read: true })
      .eq('sender_id', otherUserId)
      .eq('receiver_id', user.id)
  }

  const sendMessage = async (receiverId: string, content: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: new Error('Not authenticated') }

    const { error } = await supabase
      .from('messages')
      .insert({
        sender_id: user.id,
        receiver_id: receiverId,
        content
      })

    return { error }
  }

  return {
    conversations,
    messages,
    activeConversation,
    loading,
    fetchMessages,
    sendMessage,
    setActiveConversation
  }
}