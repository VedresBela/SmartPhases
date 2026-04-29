import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { collection, getDocs, query, orderBy, doc, updateDoc, deleteDoc, collectionGroup, addDoc, setDoc, limit } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useAuth } from '../hooks/useAuth';
import { UserProfile, Ticket, Transaction, GeneratedContent, Platform, BrandKit } from '../types';
import { toast } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { BrandProfileEditor } from '../components/admin/BrandProfileEditor';
import { AnalyticsDashboard } from '../components/admin/AnalyticsDashboard';
import { UsersTab } from '../components/admin/UsersTab';
import { BrandProfilesTab } from '../components/admin/BrandProfilesTab';
import { EmailTemplatesTab } from '../components/admin/EmailTemplatesTab';
import { EmailCampaignTab } from '../components/admin/EmailCampaignTab';
import { HistoryComponent } from './History';
import { TicketsTab } from '../components/admin/TicketsTab';
import { TransactionsTab } from '../components/admin/TransactionsTab';
import { BugReportsTab } from '../components/admin/BugReportsTab';
import { MigrationTab } from '../components/admin/MigrationTab';
import { PostEditorModal } from '../components/admin/PostEditorModal';
import { UserCreditHistoryModal } from '../components/admin/UserCreditHistoryModal';
import { SmartStrategistChat } from '../components/SmartStrategistChat';
import { Modal } from '../components/Modal';
import { getDocsOptimized } from '../utils/firestoreCache';
import { checkAndAwardBadges } from '../utils/badgeEvaluator';
import axios from 'axios';
import { format } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { tab } = useParams();
  const activeTab = tab || 'overview';
  
  const [loading, setLoading] = useState(true);
  
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [posts, setPosts] = useState<(GeneratedContent & { userId: string, userEmail: string })[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [bugReports, setBugReports] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [allBrandKits, setAllBrandKits] = useState<(BrandKit & { userId: string, userEmail: string })[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<string>('');
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<string>('all');
  const [transactionUserFilter, setTransactionUserFilter] = useState<string>('all');
  const [transactionDescriptionFilter, setTransactionDescriptionFilter] = useState<string>('');
  const [ticketUserFilter, setTicketUserFilter] = useState<string>('all');
  const [ticketStatusFilter, setTicketStatusFilter] = useState<string>('all');
  const [isAddTransactionModalOpen, setIsAddTransactionModalOpen] = useState(false);
  const [newTransaction, setNewTransaction] = useState({ userId: '', type: 'purchase' as 'purchase' | 'usage' | 'bonus' | 'refund', amount: 0, description: '' });
  const [isEditBrandProfileModalOpen, setIsEditBrandProfileModalOpen] = useState(false);
  const [editingBrandProfile, setEditingBrandProfile] = useState<BrandKit & { userId: string, userEmail: string } | null>(null);
  const [editedBrandProfileData, setEditedBrandProfileData] = useState<Partial<BrandKit>>({});
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [selectedUserForCredits, setSelectedUserForCredits] = useState<UserProfile | null>(null);
  const [isStrategistModalOpen, setIsStrategistModalOpen] = useState(false);
  const [analyzingReport, setAnalyzingReport] = useState<any | null>(null);
  const [editingBugReport, setEditingBugReport] = useState<any | null>(null);
  const [isPostEditorModalOpen, setIsPostEditorModalOpen] = useState(false);
  const [bugStatusFilter, setBugStatusFilter] = useState<string>('all');
  const [bugPlatformFilter, setBugPlatformFilter] = useState<string>('all');
  const [bugDateFrom, setBugDateFrom] = useState<string>('');
  const [bugDateTo, setBugDateTo] = useState<string>('');
  const [bugBrandFilter, setBugBrandFilter] = useState<string>('all');

  useEffect(() => {
    if (user) {
      fetchData(activeTab);
    }
  }, [user, activeTab]);

  const handleReplyTicket = async () => {
    if (!selectedTicket || !replyMessage.trim()) return;
    try {
      const ticketRef = doc(db, 'tickets', selectedTicket.id);
      const newMessage = {
        id: Date.now().toString(),
        senderId: user!.uid,
        senderRole: 'admin',
        content: replyMessage,
        createdAt: new Date().toISOString()
      };
      
      const updatedMessages = [...(selectedTicket.messages || []), newMessage];
      
      await updateDoc(ticketRef, {
        messages: updatedMessages,
        status: 'in_progress',
        updatedAt: new Date().toISOString()
      });
      
      setTickets(tickets.map(t => t.id === selectedTicket.id ? { ...t, messages: updatedMessages, status: 'in_progress' } : t));
      setSelectedTicket({ ...selectedTicket, messages: updatedMessages, status: 'in_progress' } as Ticket);
      setReplyMessage('');
      toast.success('Válasz elküldve!');
    } catch (error) {
      console.error("Error replying to ticket:", error);
      toast.error('Hiba történt a válasz küldésekor.');
    }
  };

  const handleCloseTicket = async (ticketId: string) => {
    try {
      await updateDoc(doc(db, 'tickets', ticketId), { status: 'closed', updatedAt: new Date().toISOString() });
      setTickets(tickets.map(t => t.id === ticketId ? { ...t, status: 'closed' } : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket({ ...selectedTicket, status: 'closed' } as Ticket);
      }
      toast.success('Hibajegy lezárva.');
    } catch (error) {
      console.error("Error closing ticket:", error);
      toast.error('Hiba történt a lezáráskor.');
    }
  };

  const handleAnalyzeReport = (report: any) => {
    setAnalyzingReport(report);
    setIsStrategistModalOpen(true);
  };

  const handleViewBugPost = (report: any) => {
    setEditingBugReport(report);
    setIsPostEditorModalOpen(true);
  };

  const handleAdminPostUpdate = async (newContent: string) => {
    if (!analyzingReport || !analyzingReport.itemPath) {
      toast.error("Hiba: Hiányzó elérési út a poszthoz.");
      return;
    }
    try {
      await updateDoc(doc(db, analyzingReport.itemPath), {
        content: newContent,
        adminEdited: true,
        editedByAdminAt: new Date().toISOString()
      });
      toast.success("Poszt sikeresen frissítve az admin által.");
      setBugReports(bugReports.map(b => b.id === analyzingReport.id ? { ...b, content: newContent } : b));
    } catch (error) {
      console.error("Error updating post as admin:", error);
      toast.error("Hiba a poszt frissítésekor.");
    }
  };

  const handleAddTransaction = async () => {
    if (!newTransaction.userId || newTransaction.amount === 0) {
      toast.error('Kérlek töltsd ki a felhasználót és az összeget.');
      return;
    }
    try {
      const targetUser = users.find(u => u.uid === newTransaction.userId);
      if (!targetUser) throw new Error('Felhasználó nem található.');

      const amount = (newTransaction.type === 'purchase' || newTransaction.type === 'bonus' || newTransaction.type === 'refund') ? Math.abs(newTransaction.amount) : -Math.abs(newTransaction.amount);

      console.log('Sending admin credit adjustment:', {
        targetUid: targetUser.uid,
        amount,
        type: newTransaction.type,
        description: newTransaction.description
      });

      const idToken = await user!.getIdToken(true);
      await axios.post('/api/admin/adjust-credits', {
        targetUid: targetUser.uid,
        amount,
        type: newTransaction.type,
        description: newTransaction.description
      }, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}` 
        }
      });

      toast.success('Tranzakció sikeresen rögzítve a szerveren.');
      setIsAddTransactionModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Error adding transaction via backend:', error);
      toast.error(error.response?.data?.error || 'Hiba a tranzakció hozzáadásakor.');
    }
  };

  const [lastFetchedData, setLastFetchedData] = useState<Record<string, number>>({});
  const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

  const fetchData = async (targetTab: string = activeTab) => {
    const now = Date.now();
    
    // Determine what needs to be fetched based on tab
    const usersNeeded = ['overview', 'users', 'tickets', 'bugs', 'transactions', 'brand-profiles', 'posts', 'email-campaign'].includes(targetTab);
    const ticketsNeeded = ['overview', 'tickets'].includes(targetTab);
    const bugsNeeded = ['overview', 'bugs'].includes(targetTab);
    const transactionsNeeded = ['overview', 'transactions'].includes(targetTab);
    const brandKitsNeeded = ['overview', 'bugs', 'brand-profiles', 'posts'].includes(targetTab);
    const postsNeeded = ['overview', 'posts'].includes(targetTab);

    // Identify which specific data sets are stale
    const isOverview = targetTab === 'overview';
    const fetchUsers = (targetTab === 'users' || (isOverview && users.length === 0)) && (!lastFetchedData['users'] || (now - lastFetchedData['users']) > CACHE_DURATION);
    const fetchTickets = (targetTab === 'tickets' || (isOverview && tickets.length === 0)) && (!lastFetchedData['tickets'] || (now - lastFetchedData['tickets']) > CACHE_DURATION);
    const fetchBugs = (targetTab === 'bugs' || (isOverview && bugReports.length === 0)) && (!lastFetchedData['bugs'] || (now - lastFetchedData['bugs']) > CACHE_DURATION);
    const fetchTransactions = (targetTab === 'transactions' || (isOverview && transactions.length === 0)) && (!lastFetchedData['transactions'] || (now - lastFetchedData['transactions']) > CACHE_DURATION);
    const fetchKits = (targetTab === 'brand-profiles' || (isOverview && allBrandKits.length === 0)) && (!lastFetchedData['kits'] || (now - lastFetchedData['kits']) > CACHE_DURATION);
    const fetchPostsData = (targetTab === 'posts' || (isOverview && posts.length === 0)) && (!lastFetchedData['posts'] || (now - lastFetchedData['posts']) > CACHE_DURATION);

    // If nothing is stale for this tab, skip
    const anyStale = fetchUsers || fetchTickets || fetchBugs || fetchTransactions || fetchKits || fetchPostsData;
    if (!anyStale && targetTab !== 'migration') return;

    // Only set global loading for initial load or if the current tab's primary data is missing
    const isInitial = (fetchUsers && users.length === 0) || 
                      (targetTab === 'tickets' && fetchTickets && tickets.length === 0) ||
                      (targetTab === 'bugs' && fetchBugs && bugReports.length === 0) ||
                      (targetTab === 'transactions' && fetchTransactions && transactions.length === 0) ||
                      (targetTab === 'posts' && fetchPostsData && posts.length === 0) ||
                      (targetTab === 'migration');

    if (isInitial) setLoading(true);
    
    try {
      const usersSnap = await getDocsOptimized(query(collection(db, 'users'), limit(isOverview ? 20 : 150)), 'admin_users', fetchUsers);
      const ticketsSnap = await getDocsOptimized(query(collection(db, 'tickets'), orderBy('createdAt', 'desc'), limit(isOverview ? 10 : 80)), 'admin_tickets', fetchTickets);
      const bugsSnap = await getDocsOptimized(query(collection(db, 'bugReports'), orderBy('createdAt', 'desc'), limit(isOverview ? 10 : 80)), 'admin_bugs', fetchBugs);
      const historySnap = await getDocsOptimized(query(collectionGroup(db, 'creditHistory'), orderBy('createdAt', 'desc'), limit(isOverview ? 20 : 100)), 'admin_transactions', fetchTransactions);
      const kitsSnap = await getDocsOptimized(query(collectionGroup(db, 'brandKits'), limit(isOverview ? 20 : 200)), 'admin_kits', fetchKits);

      let updatedLastFetched = { ...lastFetchedData };
      let currentUsers = users;
      
      if (fetchUsers && usersSnap) {
        currentUsers = usersSnap.map((data: any) => ({ ...data, uid: data.id } as UserProfile));
        setUsers(currentUsers);
        updatedLastFetched['users'] = now;
      }
      if (fetchTickets && ticketsSnap) {
        setTickets(ticketsSnap.map((data: any) => ({ ...data, id: data.id } as Ticket)));
        updatedLastFetched['tickets'] = now;
      }
      if (fetchBugs && bugsSnap) {
        setBugReports(bugsSnap.map((data: any) => ({ id: data.id, ...data })));
        updatedLastFetched['bugs'] = now;
      }

      if (fetchTransactions && historySnap) {
        const allTransactions: Transaction[] = historySnap.map((data: any) => {
          const userId = data.userId || 'unknown'; // Note: collectionGroup docs might not have path in plain data if from optimized cache
          const userObj = currentUsers.find(u => u.uid === userId);
          return {
            id: data.id,
            userId: userId,
            userEmail: userObj?.email || data.userEmail || 'Betöltés...',
            type: data.type || (data.amount > 0 ? 'purchase' : 'usage'),
            amount: data.amount,
            price: data.price,
            description: data.description || 'Nincs leírás',
            createdAt: data.createdAt || data.timestamp || null
          } as Transaction;
        });
        setTransactions(allTransactions);
        updatedLastFetched['transactions'] = now;
      }

      if (fetchKits && kitsSnap) {
        const processedBrandKits: (BrandKit & { userId: string, userEmail: string })[] = kitsSnap.map((data: any) => {
          const userId = data.userId || 'unknown';
          const userObj = currentUsers.find(u => u.uid === userId);
          return {
            ...data,
            id: data.id,
            userId: userId,
            userEmail: userObj?.email || data.userEmail || 'Betöltés...'
          };
        });
        setAllBrandKits(processedBrandKits);
        updatedLastFetched['kits'] = now;
      }

      // Step 3: Platform posts
      if (fetchPostsData) {
        const platforms: Platform[] = ['facebook', 'instagram', 'linkedin', 'wordpress'];
        const platformResults = await Promise.all(
          platforms.map(platform => getDocsOptimized(query(collectionGroup(db, platform), orderBy('createdAt', 'desc'), limit(isOverview ? 5 : 30)), `admin_posts_${platform}`, fetchPostsData))
        );

        let allPosts: (GeneratedContent & { userId: string, userEmail: string })[] = [];
        platformResults.forEach((results, idx) => {
          if (results) {
            results.forEach((data: any) => {
              const userId = data.userId || 'unknown';
              const userObj = currentUsers.find(u => u.uid === userId);
              allPosts.push({
                ...data,
                id: data.id,
                userId,
                brandKitId: data.brandKitId,
                userEmail: userObj?.email || data.userEmail || 'Betöltés...'
              });
            });
          }
        });
        
        allPosts.sort((a, b) => {
          let dateA = a.createdAt ? (typeof a.createdAt === 'string' ? new Date(a.createdAt).getTime() : ((a.createdAt as any).toDate ? (a.createdAt as any).toDate().getTime() : new Date(a.createdAt).getTime())) : 0;
          let dateB = b.createdAt ? (typeof b.createdAt === 'string' ? new Date(b.createdAt).getTime() : ((b.createdAt as any).toDate ? (b.createdAt as any).toDate().getTime() : new Date(b.createdAt).getTime())) : 0;
          return dateB - dateA;
        });
        setPosts(allPosts);
        updatedLastFetched['posts'] = now;
      }

      setLastFetchedData(updatedLastFetched);

    } catch (error) {
      console.error("Error fetching admin data:", error);
      // If it's a quota error, we show a more specific toast
      if (error instanceof Error && error.message.includes('Quota exceeded')) {
        toast.error("Rendszer túlterhelt (kvóta elfogyott). Kérlek próbáld később!");
      } else {
        toast.error("Hiba történt az adatok betöltésekor.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {activeTab !== 'posts' && (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
              <div className="w-12 h-[2px] bg-primary rounded-full" />
              Control
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
              Adminisztráció<br />
              <span className="text-primary">
                {activeTab === 'overview' && 'Áttekintés'}
                {activeTab === 'users' && 'Felhasználók'}
                {activeTab === 'posts' && 'Posztok'}
                {activeTab === 'brand-profiles' && 'Brandek'}
                {activeTab === 'email-templates' && 'Sablonok'}
                {activeTab === 'email-campaign' && 'Kampányok'}
                {activeTab === 'tickets' && 'Helpdesk'}
                {activeTab === 'bugs' && 'Bugok'}
                {activeTab === 'transactions' && 'Pénzügyek'}
                {activeTab === 'migration' && 'Migráció'}
              </span>
            </h1>
            <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
              Rendszerszintű kezelőfelület a SmartPhases Stúdió felügyeletéhez és a felhasználói támogatáshoz.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <AnalyticsDashboard 
          users={users}
          posts={posts}
          transactions={transactions}
        />
      )}

      {activeTab === 'users' && (
        <UsersTab 
          users={users} 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          onViewCredits={(u) => setSelectedUserForCredits(u)}
        />
      )}
      {activeTab === 'brand-profiles' && (
        <BrandProfilesTab 
          allBrandKits={allBrandKits} 
          users={users}
          onEdit={(kit) => {
            setEditingBrandProfile(kit);
            setEditedBrandProfileData(kit);
            setIsEditBrandProfileModalOpen(true);
          }}
        />
      )}
      {activeTab === 'email-templates' && (
        <EmailTemplatesTab />
      )}
      {activeTab === 'email-campaign' && (
        <EmailCampaignTab users={users} />
      )}
      {activeTab === 'posts' && (
        <HistoryComponent 
          adminMode={true} 
          isCalendarPage={true}
          isEmbedded={true}
          adminPosts={posts} 
          adminUsers={users} 
          adminBrandKits={allBrandKits} 
          onAdminPostUpdate={(updatedPost) => {
            setPosts(posts.map(p => p.id === updatedPost.id ? updatedPost : p));
          }}
          onAdminPostDelete={(postId) => {
            setPosts(posts.filter(p => p.id !== postId));
          }}
        />
      )}
      {activeTab === 'tickets' && (
        <TicketsTab 
          tickets={tickets} 
          users={users}
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          ticketUserFilter={ticketUserFilter}
          setTicketUserFilter={setTicketUserFilter}
          ticketStatusFilter={ticketStatusFilter}
          setTicketStatusFilter={setTicketStatusFilter}
          selectedTicket={selectedTicket} 
          setSelectedTicket={setSelectedTicket} 
          replyMessage={replyMessage} 
          setReplyMessage={setReplyMessage} 
          onReply={handleReplyTicket} 
          onClose={handleCloseTicket}
        />
      )}
      {activeTab === 'bugs' && (
        <BugReportsTab 
          bugReports={bugReports}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onViewPost={handleViewBugPost}
          statusFilter={bugStatusFilter}
          setStatusFilter={setBugStatusFilter}
          platformFilter={bugPlatformFilter}
          setPlatformFilter={setBugPlatformFilter}
          dateFrom={bugDateFrom}
          setDateFrom={setBugDateFrom}
          dateTo={bugDateTo}
          setDateTo={setBugDateTo}
          brandFilter={bugBrandFilter}
          setBrandFilter={setBugBrandFilter}
          brandKits={allBrandKits}
        />
      )}
      {activeTab === 'transactions' && (
        <TransactionsTab 
          transactions={transactions} 
          users={users} 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          transactionUserFilter={transactionUserFilter} 
          setTransactionUserFilter={setTransactionUserFilter} 
          transactionTypeFilter={transactionTypeFilter} 
          setTransactionTypeFilter={setTransactionTypeFilter} 
          transactionDescriptionFilter={transactionDescriptionFilter}
          setTransactionDescriptionFilter={setTransactionDescriptionFilter}
          onAddTransaction={() => setIsAddTransactionModalOpen(true)}
        />
      )}
      {activeTab === 'migration' && (
        <MigrationTab />
      )}
      {isAddTransactionModalOpen && (
        <div className="fixed inset-0 bg-[#0F2E48]/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-black mb-4">Új tranzakció</h2>
            <div className="space-y-4">
              <Select
                value={newTransaction.userId}
                onValueChange={(val) =>
                  setNewTransaction({ ...newTransaction, userId: val })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Válassz felhasználót" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.uid} value={u.uid}>
                      {u.name} ({u.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={newTransaction.type}
                onValueChange={(val) =>
                  setNewTransaction({
                    ...newTransaction,
                    type: val as any,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Tranzakció típusa" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="purchase">Vásárlás</SelectItem>
                  <SelectItem value="bonus">Bónusz</SelectItem>
                  <SelectItem value="refund">Visszatérítés</SelectItem>
                  <SelectItem value="usage">Felhasználás</SelectItem>
                </SelectContent>
              </Select>
              <input type="number" className="w-full p-2 border rounded-md" placeholder="Összeg" value={newTransaction.amount} onChange={(e) => setNewTransaction({...newTransaction, amount: Number(e.target.value)})} />
              <input type="text" className="w-full p-2 border rounded-md" placeholder="Leírás" value={newTransaction.description} onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})} />
              <div className="flex justify-end gap-2">
                <button className="px-4 py-2 rounded-md bg-transparent border border-border hover:bg-muted" onClick={() => setIsAddTransactionModalOpen(false)}>Mégse</button>
                <button className="glass-btn-primary px-4 py-2 flex items-center justify-center gap-2" onClick={handleAddTransaction}>Mentés</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {isEditBrandProfileModalOpen && editingBrandProfile && (
        <BrandProfileEditor 
          brandKit={editingBrandProfile}
          userId={editingBrandProfile.userId}
          onClose={() => {
            setIsEditBrandProfileModalOpen(false);
            setEditingBrandProfile(null);
          }}
          onSave={() => {
            setIsEditBrandProfileModalOpen(false);
            setEditingBrandProfile(null);
            fetchData();
          }}
        />
      )}

      {selectedUserForCredits && (
        <UserCreditHistoryModal
          user={selectedUserForCredits}
          transactions={transactions}
          onClose={() => setSelectedUserForCredits(null)}
        />
      )}

      {isStrategistModalOpen && analyzingReport && (
        <Modal 
          isOpen={isStrategistModalOpen} 
          onClose={() => setIsStrategistModalOpen(false)}
          title="Strategista Elemzés"
          maxWidth="2xl"
        >
          <SmartStrategistChat 
            postItem={analyzingReport}
            onClose={() => setIsStrategistModalOpen(false)}
            onPostUpdate={handleAdminPostUpdate}
          />
        </Modal>
      )}

      {isPostEditorModalOpen && editingBugReport && (
        <PostEditorModal
          isOpen={isPostEditorModalOpen}
          onClose={() => {
            setIsPostEditorModalOpen(false);
            setEditingBugReport(null);
          }}
          report={editingBugReport}
          onUpdate={() => {
            fetchData();
          }}
        />
      )}
    </div>
  );
}
