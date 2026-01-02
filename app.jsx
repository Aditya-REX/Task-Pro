import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  X,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Settings,
  Search,
  Grid,
  Activity,
  Trophy,
  Zap,
  Target,
  TrendingUp,
  Download,
  Upload,
  Share2,
  MessageSquare,
  Play,
  Pause,
  SkipForward,
  Volume2,
  VolumeX,
  Cloud,
  Wind,
  Droplets,
  Eye,
  EyeOff,
  Filter,
  SortAsc,
  BarChart3,
  PieChart,
  Flame,
  Star,
  Award,
  Gift,
  Sparkles,
  Brain,
  Mic,
  Link2,
  Copy,
  Check,
  AlertCircle,
  Info,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Edit3,
  Trash2,
  Archive,
  Tag,
  Bookmark,
  Bell,
  BellOff,
} from 'lucide-react';
import { Camera, CameraResultType } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';

const TaskTracker = () => {
  // ------------ Enhanced State Management ------------

  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('sectograph_tasks_v2');
      if (saved) return JSON.parse(saved);
    } catch { }
    const today = new Date().toISOString().split('T')[0];
    return [
      {
        id: 1,
        name: 'Morning Standup',
        description: 'Team sync meeting',
        startTime: '09:00',
        endTime: '09:30',
        duration: 30,
        color: '#10b981',
        icon: 'M',
        completed: false,
        date: today,
        recurring: null,
        reminder: null,
        priority: 'high',
        category: 'Work',
        notes: '',
        subtasks: [
          { id: 101, text: 'Review yesterday\'s progress', completed: false },
          { id: 102, text: 'Share today\'s plan', completed: false },
        ],
        tags: ['meeting', 'team'],
        dependencies: [],
        pomodoroCount: 0,
        estimatedPomodoros: 1,
        energy: 'high',
        location: null,
        attachments: [],
        comments: [],
      },
      {
        id: 2,
        name: 'Deep Work Session',
        description: 'Focus on feature development',
        startTime: '10:00',
        endTime: '12:00',
        duration: 120,
        color: '#8b5cf6',
        icon: '💻',
        completed: false,
        date: today,
        recurring: null,
        reminder: null,
        priority: 'high',
        category: 'Work',
        notes: 'Work on the new dashboard component',
        subtasks: [
          { id: 201, text: 'Design component structure', completed: false },
          { id: 202, text: 'Implement core functionality', completed: false },
          { id: 203, text: 'Add animations', completed: false },
          { id: 204, text: 'Write tests', completed: false },
        ],
        tags: ['coding', 'focus'],
        dependencies: [],
        pomodoroCount: 0,
        estimatedPomodoros: 4,
        energy: 'high',
        location: null,
        attachments: [],
        comments: [],
      },
      {
        id: 3,
        name: 'Lunch Break',
        description: 'Healthy meal and walk',
        startTime: '12:30',
        endTime: '13:30',
        duration: 60,
        color: '#ef4444',
        icon: '🍽️',
        completed: false,
        date: today,
        recurring: 'daily',
        reminder: null,
        priority: 'medium',
        category: 'Personal',
        notes: '',
        subtasks: [],
        tags: ['health', 'break'],
        dependencies: [],
        pomodoroCount: 0,
        estimatedPomodoros: 0,
        energy: 'medium',
        location: null,
        attachments: [],
        comments: [],
      },
    ];
  });

  const [habits, setHabits] = useState(() => {
    try {
      const saved = localStorage.getItem('habitkit_habits_v2');
      if (saved) return JSON.parse(saved);
    } catch { }
    return [
      {
        id: 1001,
        name: 'Morning Meditation',
        description: '10 minutes of mindfulness',
        color: '#06b6d4',
        icon: '🧘',
        frequencyType: 'daily',
        targetCount: 1,
        reminderTime: '07:00',
        completions: {},
        streak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        xp: 0,
      },
      {
        id: 1002,
        name: 'Read 30 Pages',
        description: 'Daily reading habit',
        color: '#f59e0b',
        icon: '📚',
        frequencyType: 'daily',
        targetCount: 1,
        reminderTime: '21:00',
        completions: {},
        streak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        xp: 0,
      },
    ];
  });

  // Gamification state
  const [userProfile, setUserProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('user_profile');
      if (saved) return JSON.parse(saved);
    } catch { }
    return {
      level: 1,
      xp: 0,
      totalTasksCompleted: 0,
      totalHabitsCompleted: 0,
      currentStreak: 0,
      longestStreak: 0,
      achievements: [],
      badges: [],
      title: 'Beginner',
    };
  });

  // Pomodoro state
  const [pomodoroState, setPomodoroState] = useState({
    isActive: false,
    isPaused: false,
    timeRemaining: 25 * 60, // 25 minutes in seconds
    mode: 'work', // work | shortBreak | longBreak
    currentTask: null,
    completedPomodoros: 0,
  });

  // Focus mode state
  const [focusMode, setFocusMode] = useState({
    enabled: false,
    ambientSound: null, // rain | ocean | forest | cafe | none
    soundVolume: 0.5,
  });

  // Weather state
  const [weather, setWeather] = useState(null);

  // Voice command state
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  // UI State
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());
  const [theme, setTheme] = useState(() => localStorage.getItem('sectograph_theme') || 'dark');
  const [paddingTop, setPaddingTop] = useState(0);
  const [paddingBottom, setPaddingBottom] = useState(0);
  const [showCustomization, setShowCustomization] = useState(false);
  const [showCompleted, setShowCompleted] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterEnergy, setFilterEnergy] = useState('all');
  const [sortBy, setSortBy] = useState('time'); // time | priority | energy | duration
  const [viewMode, setViewMode] = useState('clock'); // clock | calendar | habits | stats | analytics | gamification
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [clockFormat, setClockFormat] = useState(() => localStorage.getItem('sectograph_clock_format') || '24');
  const [clockStyle, setClockStyle] = useState(() => localStorage.getItem('sectograph_clock_style') || 'arc');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [showTaskDetails, setShowTaskDetails] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showExportImport, setShowExportImport] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [showAiPanel, setShowAiPanel] = useState(false);

  // Form state
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskStart, setNewTaskStart] = useState('');
  const [newTaskEnd, setNewTaskEnd] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Work');
  const [newTaskPriority, setNewTaskPriority] = useState('medium');
  const [newTaskEnergy, setNewTaskEnergy] = useState('medium');
  const [newTaskColor, setNewTaskColor] = useState('#3b82f6');
  const [newTaskIcon, setNewTaskIcon] = useState('📝');
  const [newTaskTags, setNewTaskTags] = useState([]);
  const [newTaskPomodoros, setNewTaskPomodoros] = useState(1);

  // Refs
  const pomodoroTimerRef = useRef(null);
  const audioRef = useRef(null);

  // ------------ Constants ------------

  const colorPalette = [
    '#ef4444', '#f97316', '#eab308', '#10b981', '#06b6d4',
    '#3b82f6', '#8b5cf6', '#ec4899', '#84cc16', '#14b8a6',
    '#6366f1', '#f43f5e', '#a855f7', '#22c55e', '#0ea5e9',
  ];

  const iconOptions = [
    'M', '🍽️', 'W', '📞', '☕', '📚', '💼', '🏃', '🎯', '💡',
    '🎨', '🎵', '🏋️', '📝', '🎬', '💻', '🧘', '🎮', '✈️', '🏠',
    '🛒', '💊', '🎓', '🔧', '📊', '🎪', '🌟', '⚡', '🔥', '🎁',
  ];

  const categories = ['Work', 'Personal', 'Health', 'Study', 'Social', 'Finance', 'Creative', 'Other'];

  const priorities = [
    { value: 'urgent', label: 'Urgent', color: '#dc2626', icon: '🔴' },
    { value: 'high', label: 'High', color: '#ef4444', icon: '🟠' },
    { value: 'medium', label: 'Medium', color: '#f59e0b', icon: '🟡' },
    { value: 'low', label: 'Low', color: '#6b7280', icon: '🟢' },
  ];

  const energyLevels = [
    { value: 'high', label: 'High Energy', color: '#10b981', icon: '⚡' },
    { value: 'medium', label: 'Medium Energy', color: '#f59e0b', icon: '💫' },
    { value: 'low', label: 'Low Energy', color: '#6b7280', icon: '🌙' },
  ];

  const ambientSounds = [
    { value: 'rain', label: 'Rain', icon: '🌧️' },
    { value: 'ocean', label: 'Ocean Waves', icon: '🌊' },
    { value: 'forest', label: 'Forest', icon: '🌲' },
    { value: 'cafe', label: 'Coffee Shop', icon: '☕' },
    { value: 'none', label: 'None', icon: '🔇' },
  ];

  const achievements = [
    { id: 'first_task', name: 'First Steps', description: 'Complete your first task', icon: '🎯', xp: 10 },
    { id: 'streak_7', name: 'Week Warrior', description: '7-day streak', icon: '🔥', xp: 50 },
    { id: 'streak_30', name: 'Month Master', description: '30-day streak', icon: '💪', xp: 200 },
    { id: 'tasks_100', name: 'Century', description: 'Complete 100 tasks', icon: '💯', xp: 100 },
    { id: 'early_bird', name: 'Early Bird', description: 'Complete a task before 7 AM', icon: '🌅', xp: 25 },
    { id: 'night_owl', name: 'Night Owl', description: 'Complete a task after 10 PM', icon: '🦉', xp: 25 },
    { id: 'pomodoro_master', name: 'Pomodoro Master', description: 'Complete 50 pomodoros', icon: '🍅', xp: 75 },
    { id: 'habit_hero', name: 'Habit Hero', description: 'Maintain 5 habits for a week', icon: '⭐', xp: 100 },
  ];

  // ------------ Persistence ------------

  useEffect(() => {
    localStorage.setItem('sectograph_tasks_v2', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('habitkit_habits_v2', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('sectograph_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('sectograph_clock_format', clockFormat);
  }, [clockFormat]);

  useEffect(() => {
    localStorage.setItem('sectograph_clock_style', clockStyle);
  }, [clockStyle]);

  useEffect(() => {
    localStorage.setItem('user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  // ------------ Timer Effects ------------

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Pomodoro timer
  useEffect(() => {
    if (pomodoroState.isActive && !pomodoroState.isPaused) {
      pomodoroTimerRef.current = setInterval(() => {
        setPomodoroState(prev => {
          if (prev.timeRemaining <= 1) {
            // Timer completed
            handlePomodoroComplete();
            return {
              ...prev,
              isActive: false,
              timeRemaining: prev.mode === 'work' ? 5 * 60 : 25 * 60,
              mode: prev.mode === 'work' ? 'shortBreak' : 'work',
            };
          }
          return { ...prev, timeRemaining: prev.timeRemaining - 1 };
        });
      }, 1000);
    } else {
      if (pomodoroTimerRef.current) {
        clearInterval(pomodoroTimerRef.current);
      }
    }
    return () => {
      if (pomodoroTimerRef.current) {
        clearInterval(pomodoroTimerRef.current);
      }
    };
  }, [pomodoroState.isActive, pomodoroState.isPaused]);

  // ------------ Weather Integration ------------

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const position = await Geolocation.getCurrentPosition();
        const { latitude, longitude } = position.coords;

        // Using OpenWeatherMap API (you'll need to add your API key)
        const API_KEY = 'YOUR_OPENWEATHER_API_KEY';
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
        );
        const data = await response.json();

        setWeather({
          temp: Math.round(data.main.temp),
          condition: data.weather[0].main,
          description: data.weather[0].description,
          icon: data.weather[0].icon,
          humidity: data.main.humidity,
          windSpeed: data.wind.speed,
        });
      } catch (error) {
        console.error('Weather fetch error:', error);
        // Fallback weather data
        setWeather({
          temp: 22,
          condition: 'Clear',
          description: 'clear sky',
          icon: '01d',
          humidity: 60,
          windSpeed: 3.5,
        });
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 30 * 60 * 1000); // Update every 30 minutes
    return () => clearInterval(interval);
  }, []);

  // ------------ AI Suggestions ------------

  useEffect(() => {
    // Generate AI-powered task suggestions based on patterns
    const generateSuggestions = () => {
      const suggestions = [];
      const now = new Date();
      const hour = now.getHours();

      // Morning routine suggestion
      if (hour >= 6 && hour < 9) {
        const hasMorningRoutine = tasks.some(t =>
          t.category === 'Personal' && t.startTime < '09:00'
        );
        if (!hasMorningRoutine) {
          suggestions.push({
            id: 'morning_routine',
            title: 'Add Morning Routine',
            description: 'Start your day with a morning routine task',
            action: () => {
              setNewTaskName('Morning Routine');
              setNewTaskStart('07:00');
              setNewTaskEnd('08:00');
              setNewTaskCategory('Personal');
              setShowAddTask(true);
            },
          });
        }
      }

      // Break suggestion
      const workTasks = tasks.filter(t => t.category === 'Work' && !t.completed);
      if (workTasks.length > 3) {
        const hasBreak = tasks.some(t => t.category === 'Personal' && t.name.toLowerCase().includes('break'));
        if (!hasBreak) {
          suggestions.push({
            id: 'take_break',
            title: 'Schedule a Break',
            description: 'You have many work tasks. Don\'t forget to take breaks!',
            action: () => {
              setNewTaskName('Coffee Break');
              setNewTaskCategory('Personal');
              setNewTaskEnergy('low');
              setShowAddTask(true);
            },
          });
        }
      }

      // Energy-based suggestion
      if (hour >= 14 && hour < 16) {
        suggestions.push({
          id: 'afternoon_slump',
          title: 'Low Energy Tasks',
          description: 'Afternoon energy dip - schedule low-energy tasks',
          action: () => {
            setFilterEnergy('low');
          },
        });
      }

      setAiSuggestions(suggestions);
    };

    generateSuggestions();
    const interval = setInterval(generateSuggestions, 5 * 60 * 1000); // Every 5 minutes
    return () => clearInterval(interval);
  }, [tasks]);

  // ------------ Helper Functions ------------

  const toDateStr = (d) => d.toISOString().split('T')[0];

  const formatTime = (date, use12 = false) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: use12,
    });
  };

  const formatTime12Hour = (time24) => {
    const [h, m] = time24.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const hh = h % 12 || 12;
    return `${hh}:${String(m).padStart(2, '0')} ${period}`;
  };

  const formatDate = (d) =>
    d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      weekday: 'long',
    });

  const formatPomodoroTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getTasksForDate = (date) => {
    const ds = toDateStr(date);
    return tasks.filter((t) => (t.date || toDateStr(new Date())) === ds);
  };

  const calculateXP = (task) => {
    let xp = 10; // Base XP
    if (task.priority === 'urgent') xp += 20;
    else if (task.priority === 'high') xp += 15;
    else if (task.priority === 'medium') xp += 10;
    else xp += 5;

    xp += task.duration / 10; // 1 XP per 10 minutes
    xp += (task.subtasks?.filter(st => st.completed).length || 0) * 5;

    return Math.round(xp);
  };

  const calculateLevel = (xp) => {
    return Math.floor(Math.sqrt(xp / 100)) + 1;
  };

  const getXPForNextLevel = (currentLevel) => {
    return Math.pow(currentLevel, 2) * 100;
  };

  const checkAchievements = (task) => {
    const newAchievements = [];

    // First task achievement
    if (userProfile.totalTasksCompleted === 0) {
      newAchievements.push('first_task');
    }

    // Century achievement
    if (userProfile.totalTasksCompleted + 1 === 100) {
      newAchievements.push('tasks_100');
    }

    // Early bird
    const hour = parseInt(task.startTime.split(':')[0]);
    if (hour < 7) {
      newAchievements.push('early_bird');
    }

    // Night owl
    if (hour >= 22) {
      newAchievements.push('night_owl');
    }

    return newAchievements.filter(id => !userProfile.achievements.includes(id));
  };

  // ------------ Event Handlers ------------

  const handlePomodoroComplete = () => {
    vibrate(ImpactStyle.Heavy);

    if (pomodoroState.mode === 'work' && pomodoroState.currentTask) {
      // Update task pomodoro count
      setTasks(prev => prev.map(t =>
        t.id === pomodoroState.currentTask.id
          ? { ...t, pomodoroCount: (t.pomodoroCount || 0) + 1 }
          : t
      ));

      setPomodoroState(prev => ({
        ...prev,
        completedPomodoros: prev.completedPomodoros + 1,
      }));

      // Award XP
      addXP(25);
    }

    // Play completion sound
    playNotificationSound();
  };

  const addXP = (amount) => {
    setUserProfile(prev => {
      const newXP = prev.xp + amount;
      const newLevel = calculateLevel(newXP);
      const leveledUp = newLevel > prev.level;

      if (leveledUp) {
        vibrate(ImpactStyle.Heavy);
        // Show level up notification
      }

      return {
        ...prev,
        xp: newXP,
        level: newLevel,
      };
    });
  };

  const playNotificationSound = () => {
    // Play a notification sound
    if (audioRef.current) {
      audioRef.current.play();
    }
  };

  const toggleTaskComplete = (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const isCompleting = !task.completed;

    setTasks(prev =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );

    vibrate(ImpactStyle.Medium);

    if (isCompleting) {
      // Award XP
      const xp = calculateXP(task);
      addXP(xp);

      // Check achievements
      const newAchievements = checkAchievements(task);
      if (newAchievements.length > 0) {
        setUserProfile(prev => ({
          ...prev,
          achievements: [...prev.achievements, ...newAchievements],
          totalTasksCompleted: prev.totalTasksCompleted + 1,
        }));

        // Show achievement notification
        newAchievements.forEach(achId => {
          const ach = achievements.find(a => a.id === achId);
          if (ach) {
            addXP(ach.xp);
          }
        });
      } else {
        setUserProfile(prev => ({
          ...prev,
          totalTasksCompleted: prev.totalTasksCompleted + 1,
        }));
      }
    }
  };

  const addTask = (data) => {
    const newTask = {
      id: Date.now(),
      name: data.name,
      description: data.description || '',
      startTime: data.startTime,
      endTime: data.endTime,
      duration: data.duration,
      color: data.color || colorPalette[0],
      icon: data.icon || '📝',
      date: data.date || toDateStr(selectedDate),
      completed: false,
      recurring: data.recurring || null,
      reminder: data.reminder || null,
      priority: data.priority || 'medium',
      category: data.category || 'Other',
      notes: data.notes || '',
      subtasks: data.subtasks || [],
      tags: data.tags || [],
      dependencies: data.dependencies || [],
      pomodoroCount: 0,
      estimatedPomodoros: data.estimatedPomodoros || 1,
      energy: data.energy || 'medium',
      location: data.location || null,
      attachments: data.attachments || [],
      comments: data.comments || [],
    };

    setTasks((prev) => [...prev, newTask]);
    vibrate(ImpactStyle.Light);

    if (newTask.reminder) {
      scheduleNotification(newTask);
    }
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    vibrate(ImpactStyle.Medium);
  };

  const duplicateTask = (task) => {
    const newTask = {
      ...task,
      id: Date.now(),
      completed: false,
      name: `${task.name} (Copy)`,
    };
    setTasks(prev => [...prev, newTask]);
  };

  const archiveTask = (id) => {
    // In a real app, move to archive storage
    deleteTask(id);
  };

  const exportData = () => {
    const data = {
      tasks,
      habits,
      userProfile,
      exportDate: new Date().toISOString(),
      version: '2.0',
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `task-tracker-backup-${toDateStr(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.tasks) setTasks(data.tasks);
        if (data.habits) setHabits(data.habits);
        if (data.userProfile) setUserProfile(data.userProfile);
        vibrate(ImpactStyle.Heavy);
      } catch (error) {
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
  };

  const startPomodoro = (task) => {
    setPomodoroState({
      isActive: true,
      isPaused: false,
      timeRemaining: 25 * 60,
      mode: 'work',
      currentTask: task,
      completedPomodoros: pomodoroState.completedPomodoros,
    });
    vibrate(ImpactStyle.Light);
  };

  const pausePomodoro = () => {
    setPomodoroState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  };

  const stopPomodoro = () => {
    setPomodoroState({
      isActive: false,
      isPaused: false,
      timeRemaining: 25 * 60,
      mode: 'work',
      currentTask: null,
      completedPomodoros: pomodoroState.completedPomodoros,
    });
  };

  const skipPomodoro = () => {
    setPomodoroState(prev => ({
      ...prev,
      timeRemaining: 1,
    }));
  };

  // ------------ Filtering & Sorting ------------

  const filteredTasks = useMemo(() => {
    let list = getTasksForDate(selectedDate);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          t.notes?.toLowerCase().includes(q) ||
          t.tags?.some(tag => tag.toLowerCase().includes(q))
      );
    }

    if (filterCategory !== 'all') {
      list = list.filter((t) => t.category === filterCategory);
    }

    if (filterPriority !== 'all') {
      list = list.filter((t) => t.priority === filterPriority);
    }

    if (filterEnergy !== 'all') {
      list = list.filter((t) => t.energy === filterEnergy);
    }

    if (!showCompleted) {
      list = list.filter((t) => !t.completed);
    }

    // Sorting
    list.sort((a, b) => {
      switch (sortBy) {
        case 'priority':
          const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        case 'energy':
          const energyOrder = { high: 0, medium: 1, low: 2 };
          return energyOrder[a.energy] - energyOrder[b.energy];
        case 'duration':
          return b.duration - a.duration;
        case 'time':
        default:
          return a.startTime.localeCompare(b.startTime);
      }
    });

    return list;
  }, [tasks, selectedDate, searchQuery, filterCategory, filterPriority, filterEnergy, showCompleted, sortBy]);

  // ------------ Render Components ------------

  const PomodoroTimer = () => {
    if (!pomodoroState.isActive && !pomodoroState.currentTask) return null;

    const progress = pomodoroState.mode === 'work'
      ? ((25 * 60 - pomodoroState.timeRemaining) / (25 * 60)) * 100
      : ((5 * 60 - pomodoroState.timeRemaining) / (5 * 60)) * 100;

    return (
      <div className={`fixed bottom-20 right-4 md:bottom-6 md:right-6 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        } rounded-3xl shadow-2xl p-6 border z-50 min-w-[280px]`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
              {pomodoroState.mode === 'work' ? '🍅 Focus Time' : '☕ Break Time'}
            </span>
          </div>
          <button onClick={stopPomodoro} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X size={16} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
          </button>
        </div>

        <div className="text-center mb-4">
          <div className={`text-4xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            {formatPomodoroTime(pomodoroState.timeRemaining)}
          </div>
          {pomodoroState.currentTask && (
            <div className={`text-sm mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              {pomodoroState.currentTask.name}
            </div>
          )}
        </div>

        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-center gap-2">
          <button
            onClick={pausePomodoro}
            className="p-3 rounded-xl bg-blue-500 text-white hover:bg-blue-600 transition-colors"
          >
            {pomodoroState.isPaused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button
            onClick={skipPomodoro}
            className="p-3 rounded-xl bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            <SkipForward size={18} className={theme === 'dark' ? 'text-white' : 'text-gray-900'} />
          </button>
        </div>

        <div className={`mt-4 text-xs text-center ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
          Completed today: {pomodoroState.completedPomodoros} 🍅
        </div>
      </div>
    );
  };

  const FocusModePanel = () => {
    if (!focusMode.enabled) return null;

    return (
      <div className={`fixed top-20 right-4 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        } rounded-2xl shadow-xl p-4 border z-40`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Eye size={16} className="text-purple-500" />
            <span className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Focus Mode
            </span>
          </div>
          <button
            onClick={() => setFocusMode(prev => ({ ...prev, enabled: false }))}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <X size={14} />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Ambient Sound</span>
            <select
              value={focusMode.ambientSound || 'none'}
              onChange={(e) => setFocusMode(prev => ({ ...prev, ambientSound: e.target.value }))}
              className="text-xs px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-transparent"
            >
              {ambientSounds.map(sound => (
                <option key={sound.value} value={sound.value}>
                  {sound.icon} {sound.label}
                </option>
              ))}
            </select>
          </div>

          {focusMode.ambientSound && focusMode.ambientSound !== 'none' && (
            <div className="flex items-center gap-2">
              <VolumeX size={14} className="text-gray-500" />
              <input
                type="range"
                min="0"
                max="100"
                value={focusMode.soundVolume * 100}
                onChange={(e) => setFocusMode(prev => ({ ...prev, soundVolume: e.target.value / 100 }))}
                className="flex-1"
              />
              <Volume2 size={14} className="text-gray-500" />
            </div>
          )}
        </div>
      </div>
    );
  };

  const WeatherWidget = () => {
    if (!weather) return null;

    return (
      <div className={`${theme === 'dark' ? 'bg-gradient-to-br from-blue-900 to-blue-800' : 'bg-gradient-to-br from-blue-400 to-blue-500'
        } rounded-2xl p-4 text-white shadow-lg`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-bold">{weather.temp}°C</div>
            <div className="text-sm opacity-90">{weather.description}</div>
          </div>
          <div className="text-5xl">
            {weather.condition === 'Clear' && '☀️'}
            {weather.condition === 'Clouds' && '☁️'}
            {weather.condition === 'Rain' && '🌧️'}
            {weather.condition === 'Snow' && '❄️'}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs opacity-80">
          <div className="flex items-center gap-1">
            <Droplets size={12} />
            <span>{weather.humidity}%</span>
          </div>
          <div className="flex items-center gap-1">
            <Wind size={12} />
            <span>{weather.windSpeed} m/s</span>
          </div>
        </div>
      </div>
    );
  };

  const GamificationPanel = () => {
    const xpForNext = getXPForNextLevel(userProfile.level);
    const xpProgress = (userProfile.xp % xpForNext) / xpForNext * 100;

    return (
      <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
        } rounded-3xl shadow-2xl p-6 border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
        }`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Your Progress
          </h2>
          <button
            onClick={() => setShowAchievements(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold flex items-center gap-2"
          >
            <Trophy size={18} />
            Achievements
          </button>
        </div>

        {/* Level & XP */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
                {userProfile.level}
              </div>
              <div>
                <div className={`text-lg font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Level {userProfile.level}
                </div>
                <div className="text-sm text-gray-500">{userProfile.title}</div>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {userProfile.xp}
              </div>
              <div className="text-xs text-gray-500">XP</div>
            </div>
          </div>

          <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
          <div className="text-xs text-gray-500 mt-1 text-right">
            {xpForNext - (userProfile.xp % xpForNext)} XP to next level
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="text-3xl font-bold">{userProfile.totalTasksCompleted}</div>
            <div className="text-xs opacity-90 mt-1">Tasks Done</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="text-3xl font-bold">{userProfile.currentStreak}</div>
            <div className="text-xs opacity-90 mt-1">Day Streak</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div className="text-3xl font-bold">{userProfile.achievements.length}</div>
            <div className="text-xs opacity-90 mt-1">Achievements</div>
          </div>
          <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="text-3xl font-bold">{pomodoroState.completedPomodoros}</div>
            <div className="text-xs opacity-90 mt-1">Pomodoros</div>
          </div>
        </div>

        {/* Recent Achievements */}
        <div>
          <h3 className={`text-lg font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Recent Achievements
          </h3>
          <div className="space-y-2">
            {userProfile.achievements.slice(-3).map(achId => {
              const ach = achievements.find(a => a.id === achId);
              if (!ach) return null;
              return (
                <div key={achId} className={`flex items-center gap-3 p-3 rounded-xl ${theme === 'dark' ? 'bg-gray-700/50' : 'bg-gray-50'
                  }`}>
                  <div className="text-3xl">{ach.icon}</div>
                  <div className="flex-1">
                    <div className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {ach.name}
                    </div>
                    <div className="text-xs text-gray-500">{ach.description}</div>
                  </div>
                  <div className="text-yellow-500 font-bold">+{ach.xp} XP</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const AISuggestionsPanel = () => {
    if (!showAiPanel || aiSuggestions.length === 0) return null;

    return (
      <div className={`mb-4 ${theme === 'dark' ? 'bg-gradient-to-r from-purple-900 to-blue-900' : 'bg-gradient-to-r from-purple-100 to-blue-100'
        } rounded-2xl p-4 border ${theme === 'dark' ? 'border-purple-700' : 'border-purple-200'
        }`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain size={20} className="text-purple-500" />
            <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              AI Suggestions
            </span>
          </div>
          <button
            onClick={() => setShowAiPanel(false)}
            className="p-1 hover:bg-white/10 rounded-lg"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-2">
          {aiSuggestions.map(suggestion => (
            <div key={suggestion.id} className={`p-3 rounded-xl ${theme === 'dark' ? 'bg-white/10' : 'bg-white/50'
              } backdrop-blur-sm`}>
              <div className={`font-semibold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {suggestion.title}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                {suggestion.description}
              </div>
              <button
                onClick={suggestion.action}
                className="px-3 py-1.5 rounded-lg bg-purple-500 text-white text-sm font-semibold hover:bg-purple-600 transition-colors"
              >
                Apply Suggestion
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Main render continues in next part...

  return (
    <div
      className={
        theme === 'dark'
          ? 'bg-gray-900 text-white min-h-screen'
          : 'bg-gray-100 text-gray-900 min-h-screen'
      }
      style={{ paddingTop: `${paddingTop}px`, paddingBottom: `${paddingBottom}px` }}
    >
      <div className="max-w-7xl mx-auto p-4 md:p-6 overflow-y-auto pb-20 md:pb-6">
        {/* Enhanced Header with Gamification */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
              {userProfile.level}
            </div>
            <div>
              <h1 className="text-xl font-bold">Task & Habit Tracker Pro</h1>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500">Level {userProfile.level}</span>
                <span className="text-gray-400">•</span>
                <span className="text-yellow-500 flex items-center gap-1">
                  <Zap size={12} />
                  {userProfile.xp} XP
                </span>
                {userProfile.currentStreak > 0 && (
                  <>
                    <span className="text-gray-400">•</span>
                    <span className="text-orange-500 flex items-center gap-1">
                      <Flame size={12} />
                      {userProfile.currentStreak} day streak
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {aiSuggestions.length > 0 && (
              <button
                onClick={() => setShowAiPanel(!showAiPanel)}
                className="relative p-2 rounded-xl border border-purple-500 bg-purple-500/10 text-purple-500 hover:bg-purple-500/20 transition-colors"
              >
                <Brain size={18} />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center">
                  {aiSuggestions.length}
                </span>
              </button>
            )}

            <button
              onClick={() => setFocusMode(prev => ({ ...prev, enabled: !prev.enabled }))}
              className={`p-2 rounded-xl border ${focusMode.enabled
                  ? 'border-purple-500 bg-purple-500 text-white'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                } hover:opacity-80 transition-all`}
            >
              {focusMode.enabled ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>

            <button
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <button
              onClick={() => setShowExportImport(true)}
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Download size={18} />
            </button>

            <button
              onClick={() => setShowCustomization((v) => !v)}
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* AI Suggestions Panel */}
        <AISuggestionsPanel />

        {/* Focus Mode Panel */}
        <FocusModePanel />

        {/* Pomodoro Timer */}
        <PomodoroTimer />

        {/* View Mode Tabs */}
        <div className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {[
              { id: 'clock', label: 'Clock', icon: Clock },
              { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
              { id: 'habits', label: 'Habits', icon: Grid },
              { id: 'stats', label: 'Stats', icon: BarChart3 },
              { id: 'analytics', label: 'Analytics', icon: TrendingUp },
              { id: 'gamification', label: 'Progress', icon: Trophy },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setViewMode(id)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${viewMode === id
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg scale-105'
                    : theme === 'dark'
                      ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Weather & Quick Stats */}
          <div className="lg:col-span-1 space-y-4">
            <WeatherWidget />

            {/* Quick Actions */}
            <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              } rounded-2xl shadow-lg p-4 border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
              }`}>
              <h3 className={`text-sm font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Quick Actions
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setShowAddTask(true)}
                  className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 hover:from-blue-600 hover:to-blue-700 transition-all"
                >
                  <Plus size={18} />
                  New Task
                </button>
                <button
                  onClick={() => setShowAddHabit(true)}
                  className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 hover:from-purple-600 hover:to-purple-700 transition-all"
                >
                  <Grid size={18} />
                  New Habit
                </button>
              </div>
            </div>

            {/* Today's Summary */}
            <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
              } rounded-2xl shadow-lg p-4 border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
              }`}>
              <h3 className={`text-sm font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Today's Summary
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Tasks', value: getTasksForDate(new Date()).length, icon: CheckCircle, color: 'blue' },
                  { label: 'Completed', value: getTasksForDate(new Date()).filter(t => t.completed).length, icon: Check, color: 'green' },
                  { label: 'Pomodoros', value: pomodoroState.completedPomodoros, icon: Target, color: 'red' },
                  { label: 'XP Earned', value: '+' + Math.round(userProfile.xp * 0.1), icon: Zap, color: 'yellow' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon size={16} className={`text-${color}-500`} />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
                    </div>
                    <span className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {viewMode === 'gamification' && <GamificationPanel />}

            {viewMode === 'clock' && (
              <div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                } rounded-3xl shadow-2xl p-6 border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                }`}>
                <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  24-Hour Clock View
                </h2>
                <p className="text-gray-500">Clock visualization coming soon...</p>
              </div>
            )}

            {/* Other view modes would go here */}
          </div>
        </div>
      </div>

      {/* Hidden audio element for notifications */}
      <audio ref={audioRef} src="/notification.mp3" preload="auto" />
    </div>
  );
};

export default TaskTracker;