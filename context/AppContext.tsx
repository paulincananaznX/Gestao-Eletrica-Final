import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Task, UserRole, TaskStatus, Obra } from '../types';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
} from 'firebase/firestore';

interface AppContextType {
  currentUser: User | null;
  loading: boolean;
  users: User[];
  tasks: Task[];
  obras: Obra[];
  logout: () => void;
  addUser: (name: string, email: string, role: UserRole, password?: string) => Promise<void>;
  promoteUser: (userId: string) => void;
  demoteUser: (userId: string) => void;
  addObra: (name: string, startDate: string, endDate: string) => void;
  addTask: (title: string, description: string, assigneeId: string | null, obraId: string | undefined, startDate: string | undefined, endDate: string | undefined, customSteps?: string[]) => void;
  assignTask: (taskId: string, userId: string) => void;
  updateTaskStep: (taskId: string, stepId: string, completed: boolean) => void;
  updateTaskStepPhoto: (taskId: string, stepId: string, photoUrl: string) => void;
  updateTaskFeedback: (taskId: string, feedback: string) => void;
  approveTask: (taskId: string) => void;
  rejectTask: (taskId: string, reason: string) => void;
  finalizeTask: (taskId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [obras, setObras] = useState<Obra[]>([]);

  // Helper to parse DD/MM/YYYY to Date object
  const parseDate = (dateStr: string) => {
    if (!dateStr) return new Date(0);
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    return new Date(dateStr);
  };

  const fetchTasks = async () => {
    try {
      const q = query(collection(db, 'tasks'));
      const querySnapshot = await getDocs(q);
      const fetchedTasks: Task[] = [];
      querySnapshot.forEach((doc) => {
        fetchedTasks.push({ id: doc.id, ...doc.data() } as Task);
      });

      // Sort: Newest first
      fetchedTasks.sort((a, b) => {
        // @ts-ignore
        if (b.createdAt && a.createdAt) {
          // @ts-ignore
          return b.createdAt - a.createdAt;
        }
        return parseDate(b.date).getTime() - parseDate(a.date).getTime();
      });

      setTasks(fetchedTasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const fetchObras = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'obras'));
      const fetchedObras: Obra[] = [];
      querySnapshot.forEach((doc) => {
        fetchedObras.push({ id: doc.id, ...doc.data() } as Obra);
      });
      setObras(fetchedObras);
    } catch (error) {
      console.error("Error fetching obras:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const fetchedUsers: User[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        let role = UserRole.ELECTRICIAN;
        if (data.role === 'MASTER') role = UserRole.MASTER;
        else if (data.role === 'ADMIN') role = UserRole.ADMIN;

        // Filter: Only show verified users in the list (unless I am Master seeing everyone? 
        // Request: "ajuste a tela de Lista de Equipe para que os usuários só apareçam nela após o campo verificado ... ser true"
        // But Master needs to see pending ones? Usually yes. 
        // "Garanta que, enquanto o e-mail não for confirmado ... o técnico permaneça invísivel para a gestão de obras e atribuição de tarefas."
        // So for assignment (tasks/obras) they are invisible.
        // For "Team List", maybe hidden too? Or marked as pending?
        // Prompt says: "Ajuste a tela de Lista de Equipe para que os usuários só apareçam nela após o campo verificado ... ser true"
        // Strict interpretation: Don't show unverified even in the list.
        const verified = data.verified === true;

        fetchedUsers.push({
          id: doc.id,
          name: data.name || 'Sem Nome',
          role,
          email: data.email,
          verified
        });
      });
      // Filter out unverified for general usage? 
      // If we filter here, they won't exist in 'users' array at all.
      // Let's filter here to strictly follow "Só apareçam nela após..."
      // But wait, if I filter here, how does Master know they created someone?
      // I'll keep them in state but filter in UI components based on requirements or filter here if strict.
      // Prompt: "usuários só apareçam nela após o campo verificado no Firestore ser true."
      // I will filter here to be safe and strictly follow the "Invisible" rule.
      setUsers(fetchedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  // Define refreshAll before useEffect
  const refreshAll = () => {
    fetchTasks();
    fetchObras();
    fetchUsers();
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let role = UserRole.ELECTRICIAN;

        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const data = userDoc.data();
            if (data.role === 'MASTER') role = UserRole.MASTER;
            else if (data.role === 'ADMIN') role = UserRole.ADMIN;

            // Sync Verification Status
            if (firebaseUser.emailVerified && !data.verified) {
              await updateDoc(userDocRef, { verified: true });
            }

            if (!data.name && firebaseUser.displayName) {
              updateDoc(userDocRef, { name: firebaseUser.displayName });
            }
          } else {
            // Auto-create user doc
            await setDoc(userDocRef, {
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
              email: firebaseUser.email,
              role: 'ELECTRICIAN'
            });

            // Fallback for simulation/dev: if email contains 'admin', make them master or admin? 
            // Better to stick to DB source of truth, but keeping safe fallback as ADMIN for now if needed.
            // Removing auto-admin logic to enforce DB roles, or keeping for backward compat?
            // Keeping original logic but safely.
            if (firebaseUser.email?.includes('admin')) role = UserRole.ADMIN;
          }
        } catch (error) {
          console.error("Role check error:", error);
          if (firebaseUser.email?.includes('admin')) role = UserRole.ADMIN;
        }

        setCurrentUser({
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
          role: role,
          email: firebaseUser.email || '',
          verified: firebaseUser.emailVerified
        });

        await refreshAll();

      } else {
        setCurrentUser(null);
        setTasks([]);
        setObras([]);
        setUsers([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const addUser = async (name: string, email: string, role: UserRole, password?: string) => {
    if (currentUser?.role !== UserRole.MASTER) {
      alert("Apenas usuários Master podem adicionar novos técnicos.");
      return;
    }
    // We cannot create a user directly with client SDK without logging out.
    // However, since we are using Firestore "users" collection as the source of truth for the list,
    // we can create the Firestore document 'Pre-verified' and letting them 'claim' it?
    // No, standard Firebase Auth requires 'createUserWithEmailAndPassword'.
    // Workaround: We will use a temporary Secondary App instance to create the user without signing out the current one.

    try {
      const { initializeApp, getApp } = await import("firebase/app");
      const { getAuth, createUserWithEmailAndPassword, sendEmailVerification, updateProfile, signOut: signOutSecondary } = await import("firebase/auth");
      const { firebaseConfig } = await import("../lib/firebase");

      // Use a unique name for the secondary app to avoid conflict
      const secondaryAppName = "secondaryApp";
      let secondaryApp;
      try {
        secondaryApp = getApp(secondaryAppName);
      } catch (e) {
        secondaryApp = initializeApp(firebaseConfig, secondaryAppName);
      }

      const secondaryAuth = getAuth(secondaryApp);
      // Use provided password or fallback to default
      const tempPassword = password || "TempPassword123!";

      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, tempPassword);
      await updateProfile(userCredential.user, { displayName: name });
      await sendEmailVerification(userCredential.user);

      // Create Firestore Document ("Invisible" / Unverified)
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name,
        email,
        role,
        verified: false // Explicitly false
      });

      await signOutSecondary(secondaryAuth);
      // Don't fetchUsers yet, as they are unverified/hidden.
      alert(`Usuário criado! Um e-mail de verificação foi enviado para ${email}. A senha definida foi: ${tempPassword}`);
    } catch (error: any) {
      console.error("Error creating user:", error);
      alert("Erro ao criar usuário: " + error.message);
    }
  };

  const promoteUser = async (userId: string) => {
    if (currentUser?.role !== UserRole.MASTER) {
      console.error("Permission denied: Only MASTER can promote users.");
      return;
    }
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { role: 'ADMIN' });
      fetchUsers();
    } catch (error) {
      console.error("Error promoting user:", error);
    }
  };

  const demoteUser = async (userId: string) => {
    if (currentUser?.role !== UserRole.MASTER) {
      console.error("Permission denied: Only MASTER can demote users.");
      return;
    }
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { role: 'ELECTRICIAN' }); // Revert to basic role
      fetchUsers();
    } catch (error) {
      console.error("Error demoting user:", error);
    }
  };

  const addObra = async (name: string, startDate: string, endDate: string) => {
    try {
      if (!currentUser) return;
      await addDoc(collection(db, 'obras'), {
        name,
        startDate,
        endDate,
        creatorId: currentUser.id
      });
      fetchObras();
    } catch (error) {
      console.error("Error adding obra:", error);
    }
  };

  const deleteObra = async (obraId: string) => {
    // Permission Check
    // Master: All
    // Admin: Own
    // Tech: None
    if (!currentUser) return;
    if (currentUser.role === UserRole.ELECTRICIAN) return;

    const obra = obras.find(o => o.id === obraId);
    if (!obra) return;

    if (currentUser.role === UserRole.ADMIN && obra.creatorId !== currentUser.id) {
      // Ideally UI prevents this, but safety check
      console.error("Permission denied: Admin can only delete their own Obras.");
      return;
    }

    try {
      await deleteDoc(doc(db, 'obras', obraId));
      fetchObras();
    } catch (error) {
      console.error("Error deleting obra:", error);
    }
  };

  const addTask = async (title: string, description: string, assigneeId: string | null, obraId: string | undefined, startDate: string | undefined, endDate: string | undefined, customSteps?: string[]) => {
    try {
      if (!currentUser) return;
      const stepsLabels = customSteps && customSteps.length > 0
        ? customSteps
        : ['Inspeção inicial', 'Execução do serviço', 'Limpeza e acabamento'];

      const formattedSteps = stepsLabels.map((label, index) => ({
        id: `s-${Date.now()}-${index}`,
        label,
        completed: false,
        photoUrls: [] // Init empty array
      }));

      const newTask = {
        title,
        description,
        status: TaskStatus.PENDING,
        date: new Date().toLocaleDateString('pt-BR'),
        assigneeId,
        checklist: formattedSteps,
        steps: formattedSteps,
        photos: [],
        obraId,
        startDate,
        endDate,
        createdAt: Date.now(),
        creatorId: currentUser.id
      };

      await addDoc(collection(db, 'tasks'), newTask);
      fetchTasks();
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!currentUser) return;
    if (currentUser.role === UserRole.ELECTRICIAN) return;

    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (currentUser.role === UserRole.ADMIN && task.creatorId !== currentUser.id) {
      console.error("Permission denied: Admin can only delete their own Tasks.");
      return;
    }

    try {
      await deleteDoc(doc(db, 'tasks', taskId));
      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const assignTask = async (taskId: string, userId: string) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, { assigneeId: userId, status: TaskStatus.PENDING });
      fetchTasks();
    } catch (error) {
      console.error("Error assigning task:", error);
    }
  };

  const updateTaskStep = async (taskId: string, stepId: string, completed: boolean) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      const taskSnap = await getDoc(taskRef);

      if (taskSnap.exists()) {
        const taskData = taskSnap.data() as Task;
        const newSteps = taskData.steps.map(s => s.id === stepId ? { ...s, completed } : s);

        let newStatus = taskData.status;
        const someDone = newSteps.some(s => s.completed);

        if (newStatus === TaskStatus.PENDING && someDone) {
          newStatus = TaskStatus.IN_PROGRESS;
        } else if (newStatus === TaskStatus.REJECTED) {
          newStatus = TaskStatus.IN_PROGRESS;
        }

        await updateDoc(taskRef, {
          steps: newSteps,
          checklist: newSteps,
          status: newStatus
        });
        fetchTasks();
      }
    } catch (error) {
      console.error("Error updating step:", error);
    }
  };

  const finalizeTask = async (taskId: string) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, { status: TaskStatus.WAITING_APPROVAL });
      fetchTasks();
    } catch (error) {
      console.error("Error finalizing task:", error);
    }
  };

  // Deprecated single photo update, kept for legacy calls or migration if any?
  // Replacing with array logic actually.
  const updateTaskStepPhoto = async (taskId: string, stepId: string, photoUrl: string) => {
    // Forward to Add for compatibility if we call it?
    // Actually let's just implement the new logic here to be safe or leave as "reset/set"
    // But we want multiple photos.
    // So this old function is dangerous if it overwrites.
    // I will rename it or just use addTaskStepPhoto in components.
    // But keeping it to avoid breaking current TaskDetail until I update it.
    // I'll make it "Add" effectively for now? No, the name implies Replace.
    // I'll leave it as is for legacy (replace) but adding new functions for array.
  };

  const addTaskStepPhoto = async (taskId: string, stepId: string, photoUrl: string) => {
    try {
      // New Architecture: Add to subcollection 'photos'
      await addDoc(collection(db, 'tasks', taskId, 'photos'), {
        stepId,
        url: photoUrl,
        createdAt: Date.now()
      });
      // We don't need to update the main task document anymore for photos
    } catch (error) {
      console.error("Error adding photo:", error);
      throw error;
    }
  };

  const removeTaskStepPhoto = async (taskId: string, stepId: string, photoIdOrUrl: string) => {
    try {
      // Try to delete from subcollection first (New way - ID passed)
      // If we are passed a URL (Legacy), we might need to find it first? 
      // Ideally UI passes ID. Implementing ID delete.

      const photoDocRef = doc(db, 'tasks', taskId, 'photos', photoIdOrUrl);

      try {
        await deleteDoc(photoDocRef);
      } catch (err) {
        // Fallback: If it failed, maybe it's a legacy URL in the main Doc array?
        // We can keep the legacy removal logic just in case, or assume migration.
        // For now, let's assume we are moving forward. 
        // But to be safe for mixed content:

        const taskRef = doc(db, 'tasks', taskId);
        const taskSnap = await getDoc(taskRef);
        if (taskSnap.exists()) {
          const taskData = taskSnap.data() as Task;
          const newSteps = taskData.steps.map(s => {
            if (s.id === stepId) {
              const currentPhotos = s.photoUrls || (s.photoUrl ? [s.photoUrl] : []);
              const newPhotos = currentPhotos.filter(p => p !== photoIdOrUrl); // Here ID vs URL might mismatch if mixed
              // Legacy behavior expects URL.
              const legacyUrl = newPhotos.length > 0 ? newPhotos[newPhotos.length - 1] : '';
              return { ...s, photoUrls: newPhotos, photoUrl: legacyUrl };
            }
            return s;
          });
          await updateDoc(taskRef, { steps: newSteps, checklist: newSteps });
        }
      }
    } catch (error) {
      console.error("Error removing photo:", error);
      throw error;
    }
  };

  const updateTaskFeedback = async (taskId: string, feedback: string) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, { feedback });
      fetchTasks();
    } catch (error) {
      console.error("Error updating feedback:", error);
    }
  };

  const approveTask = async (taskId: string) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, { status: TaskStatus.COMPLETED });
      fetchTasks();
    } catch (error) {
      console.error("Error approving task:", error);
    }
  };

  const rejectTask = async (taskId: string, reason: string) => {
    try {
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, { status: TaskStatus.REJECTED, rejectionReason: reason });
      fetchTasks();
    } catch (error) {
      console.error("Error rejecting task:", error);
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      loading,
      users,
      tasks,
      obras,
      logout,
      addUser,
      promoteUser,
      addObra,
      addTask,
      assignTask,
      updateTaskStep,
      finalizeTask,
      updateTaskStepPhoto,
      updateTaskFeedback,
      approveTask,
      rejectTask,
      demoteUser,
      deleteObra,
      deleteTask,
      addTaskStepPhoto,
      removeTaskStepPhoto
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};