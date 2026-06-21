/**
 * Supabase Client Configuration with Dynamic Demo Mode Proxy
 *
 * Exports:
 * - supabase: dynamically switched client (uses real Supabase or Local Mock)
 * - createServerSupabaseClient: server-side client factory
 * - enableDemoMode / disableDemoMode: functions to switch modes at runtime
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '') as string;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '') as string;

const isBrowser = typeof window !== 'undefined';

// Initial check for hardcoded placeholders
const isConfigMock = !supabaseUrl || 
                     !supabaseAnonKey || 
                     supabaseUrl.includes('your-project') || 
                     supabaseUrl.includes('dummy');

export function enableDemoMode() {
  if (isBrowser) {
    localStorage.setItem('ecopilot_demo_mode', 'true');
  }
}

export function disableDemoMode() {
  if (isBrowser) {
    localStorage.removeItem('ecopilot_demo_mode');
  }
}

const getMockStore = () => {
  if (isBrowser) {
    return {
      getItem: (k: string) => localStorage.getItem(k),
      setItem: (k: string, v: string) => localStorage.setItem(k, v),
      removeItem: (k: string) => localStorage.removeItem(k),
    };
  } else {
    const g = global as any;
    g.__mock_db = g.__mock_db || {};
    return {
      getItem: (k: string) => g.__mock_db[k] || null,
      setItem: (k: string, v: string) => { g.__mock_db[k] = v; },
      removeItem: (k: string) => { delete g.__mock_db[k]; },
    };
  }
};

// Seed function for gorgeous initial stats
function seedMockData(userId: string) {
  const store = getMockStore();
  const getTableKey = (t: string) => `ecopilot_table_${t}`;

  // 1. Profile
  const profileKey = getTableKey('profiles');
  if (!store.getItem(profileKey)) {
    const defaultProfile = {
      id: userId,
      display_name: 'EcoPilot Pioneer',
      avatar_url: null,
      onboarded_at: new Date().toISOString(),
      preferences: { notifications: true, theme: 'forest' },
      created_at: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date().toISOString()
    };
    store.setItem(profileKey, JSON.stringify([defaultProfile]));
  }

  // 2. Lifestyle Inputs
  const lifestyleKey = getTableKey('lifestyle_inputs');
  if (!store.getItem(lifestyleKey)) {
    const defaultInputs = {
      id: 'input-1',
      user_id: userId,
      transport: { carPetrol: 180, evKm: 100, publicKm: 120 },
      electricity: { kwh: 220 },
      food: { diet: 'low-meat' },
      shopping: { clothing: 2, electronics: 0, appliances: 0 },
      waste: { landfill: 15, recycled: 5 },
      created_at: new Date().toISOString()
    };
    store.setItem(lifestyleKey, JSON.stringify([defaultInputs]));
  }

  // 3. Carbon Records (6 Months of decreasing footprint)
  const carbonKey = getTableKey('carbon_records');
  if (!store.getItem(carbonKey)) {
    const now = new Date();
    const records = [];
    
    const historicalData = [
      { monthOffset: 5, transport: 240, electricity: 180, food: 100, shopping: 40, waste: 20 },
      { monthOffset: 4, transport: 210, electricity: 165, food: 95, shopping: 35, waste: 20 },
      { monthOffset: 3, transport: 180, electricity: 150, food: 90, shopping: 35, waste: 20 },
      { monthOffset: 2, transport: 150, electricity: 130, food: 90, shopping: 30, waste: 20 },
      { monthOffset: 1, transport: 120, electricity: 110, food: 85, shopping: 25, waste: 20 },
      { monthOffset: 0, transport: 95, electricity: 90, food: 80, shopping: 25, waste: 20 },
    ];

    for (const d of historicalData) {
      const pStart = new Date(now.getFullYear(), now.getMonth() - d.monthOffset, 1);
      const pEnd = new Date(now.getFullYear(), now.getMonth() - d.monthOffset + 1, 0);
      const total = d.transport + d.electricity + d.food + d.shopping + d.waste;
      
      records.push({
        id: `rec-${d.monthOffset}`,
        user_id: userId,
        period_start: pStart.toISOString().split('T')[0],
        period_end: pEnd.toISOString().split('T')[0],
        transport_kg: d.transport,
        electricity_kg: d.electricity,
        food_kg: d.food,
        shopping_kg: d.shopping,
        waste_kg: d.waste,
        total_kg: total,
        created_at: pEnd.toISOString()
      });
    }
    store.setItem(carbonKey, JSON.stringify(records));
  }

  // 4. Score History (correspondingly increasing scores)
  const scoreKey = getTableKey('score_history');
  if (!store.getItem(scoreKey)) {
    const now = new Date();
    const scores = [
      { offset: 5, score: 45, tier: 'Bronze' as const },
      { offset: 4, score: 52, tier: 'Silver' as const },
      { offset: 3, score: 58, tier: 'Silver' as const },
      { offset: 2, score: 67, tier: 'Gold' as const },
      { offset: 1, score: 74, tier: 'Gold' as const },
      { offset: 0, score: 82, tier: 'Platinum' as const },
    ];
    
    const scoreRecords = scores.map(s => {
      const pDate = new Date(now.getFullYear(), now.getMonth() - s.offset, 28);
      return {
        id: `scr-${s.offset}`,
        user_id: userId,
        score: s.score,
        tier: s.tier,
        computed_at: pDate.toISOString()
      };
    });
    store.setItem(scoreKey, JSON.stringify(scoreRecords));
  }

  // 5. Goals
  const goalsKey = getTableKey('goals');
  if (!store.getItem(goalsKey)) {
    const goals = [
      {
        id: 'g-1',
        user_id: userId,
        title: 'Switch 10 rooms to smart LED bulbs',
        type: 'electricity',
        target_value: 30,
        current_value: 30,
        baseline_value: 100,
        deadline: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'completed' as const,
        created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'g-2',
        user_id: userId,
        title: 'Walk or cycle to shops instead of driving',
        type: 'transport',
        target_value: 40,
        current_value: 25,
        baseline_value: 0,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'active' as const,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'g-3',
        user_id: userId,
        title: 'Adopt Meatless Mondays dietary shift',
        type: 'food',
        target_value: 15,
        current_value: 5,
        baseline_value: 0,
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'active' as const,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    store.setItem(goalsKey, JSON.stringify(goals));
  }

  // 6. AI Insights
  const insightsKey = getTableKey('ai_insights');
  if (!store.getItem(insightsKey)) {
    const mockInsight = {
      id: 'insight-1',
      user_id: userId,
      kind: 'lifestyle_analysis',
      payload: {
        emissionAnalysis: "Your transport footprint is your largest category (38%), driven primarily by private petrol car usage. Your electricity footprint is below regional averages due to conscious AC utilization.",
        topActions: [
          {
            action: "Car-pool to work twice a week",
            category: "Transport",
            estimatedCO2SavedKg: 45,
            estimatedINRSaving: 1200,
            difficulty: "Medium" as const,
            timeToImpact: "Immediate",
            detailedPlan: ["Coordinate with nearby colleagues", "Agree on weekly rotation schedule", "Share fuel expenses"],
            explanation: "Car-pooling increases average vehicle occupancy, drastically reducing per-person carbon emissions."
          },
          {
            action: "Set AC thermostat to 24°C instead of 20°C",
            category: "Electricity",
            estimatedCO2SavedKg: 35,
            estimatedINRSaving: 900,
            difficulty: "Easy" as const,
            timeToImpact: "Immediate",
            detailedPlan: ["Adjust cooling temp on AC remote", "Clean AC dust filters monthly", "Circulate cool air with ceiling fans"],
            explanation: "Every degree Celsius set higher on your AC saves roughly 6% in utility electricity load."
          },
          {
            action: "Switch to low-meat or plant-based lunch choices",
            category: "Food",
            estimatedCO2SavedKg: 30,
            estimatedINRSaving: 800,
            difficulty: "Medium" as const,
            timeToImpact: "1 month",
            detailedPlan: ["Map out local vegetarian options", "Prepare plant-protein rich recipes", "Start with twice a week substitution"],
            explanation: "Plant-based lunches release up to 90% fewer greenhouse gases than red meat equivalents."
          },
          {
            action: "Compost kitchen organic waste fully",
            category: "Waste",
            estimatedCO2SavedKg: 8,
            estimatedINRSaving: 150,
            difficulty: "Easy" as const,
            timeToImpact: "Immediate",
            detailedPlan: ["Separate wet food scraps in a separate bin", "Add organic waste to home composter", "Mix in dry leaves or soil for aeration"],
            explanation: "Composting organic matter aerobically avoids anaerobic decay in landfills, reducing methane release."
          }
        ],
        weeklyPlan: [
          { day: "Monday", task: "Walk to the local market instead of using the car" },
          { day: "Tuesday", task: "Set your home and office AC cooling to 24°C" },
          { day: "Wednesday", task: "Try a low-carbon vegetarian diet for the day" },
          { day: "Thursday", task: "Opt for public transport or carpool to work" },
          { day: "Friday", task: "Inspect home appliances for standby energy draw" },
          { day: "Saturday", task: "Separate wet and dry household waste bins" },
          { day: "Sunday", task: "Review your carbon savings dashboard and set a new goal" }
        ],
        estimatedCO2Saved: 118,
        estimatedINRSaving: 3050
      },
      created_at: new Date().toISOString()
    };
    store.setItem(insightsKey, JSON.stringify([mockInsight]));
  }
}

// Mock Query Builder
class MockQueryBuilder {
  private table: string;
  private filterCol: string | null = null;
  private filterVal: any = null;
  private orderByCol: string | null = null;
  private orderAsc: boolean = true;
  private limitVal: number | null = null;

  constructor(table: string) {
    this.table = table;
  }

  select(columns?: string) {
    return this;
  }

  eq(column: string, value: any) {
    this.filterCol = column;
    this.filterVal = value;
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.orderByCol = column;
    this.orderAsc = options?.ascending ?? true;
    return this;
  }

  limit(count: number) {
    this.limitVal = count;
    return this;
  }

  single() {
    return this.execute(true);
  }

  async then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    try {
      const res = await this.execute();
      if (onfulfilled) return onfulfilled(res);
      return res;
    } catch (err) {
      if (onrejected) return onrejected(err);
      throw err;
    }
  }

  async insert(data: any) {
    const store = getMockStore();
    const key = `ecopilot_table_${this.table}`;
    const records = JSON.parse(store.getItem(key) || '[]');
    const userSession = store.getItem('ecopilot_session');
    const user = userSession ? JSON.parse(userSession).user : { id: 'mock-user-id' };
    
    const newRecords = Array.isArray(data) ? data : [data];
    const inserted = newRecords.map(item => {
      const record = {
        id: Math.random().toString(36).substring(2, 11),
        user_id: user.id,
        created_at: new Date().toISOString(),
        computed_at: new Date().toISOString(),
        period_start: new Date().toISOString().split('T')[0],
        period_end: new Date().toISOString().split('T')[0],
        ...item
      };
      records.push(record);
      return record;
    });

    store.setItem(key, JSON.stringify(records));

    if (this.table !== 'activity_log') {
      const logKey = `ecopilot_table_activity_log`;
      const logs = JSON.parse(store.getItem(logKey) || '[]');
      logs.push({
        id: Math.random().toString(36).substring(2, 11),
        user_id: user.id,
        action: `insert_${this.table}`,
        metadata: { id: inserted[0].id },
        created_at: new Date().toISOString()
      });
      store.setItem(logKey, JSON.stringify(logs));
    }

    return { data: Array.isArray(data) ? inserted : inserted[0], error: null };
  }

  async upsert(data: any) {
    const store = getMockStore();
    const key = `ecopilot_table_${this.table}`;
    const records = JSON.parse(store.getItem(key) || '[]');
    const userSession = store.getItem('ecopilot_session');
    const user = userSession ? JSON.parse(userSession).user : { id: 'mock-user-id' };

    const inputData = Array.isArray(data) ? data : [data];
    
    const updated = inputData.map(item => {
      const matchIdx = records.findIndex((r: any) => r.id === item.id || (item.id === undefined && r.user_id === user.id));
      const record = {
        id: item.id || Math.random().toString(36).substring(2, 11),
        user_id: user.id,
        created_at: new Date().toISOString(),
        computed_at: new Date().toISOString(),
        period_start: new Date().toISOString().split('T')[0],
        period_end: new Date().toISOString().split('T')[0],
        ...item,
        updated_at: new Date().toISOString()
      };
      if (matchIdx > -1) {
        records[matchIdx] = record;
      } else {
        records.push(record);
      }
      return record;
    });

    store.setItem(key, JSON.stringify(records));
    return { data: Array.isArray(data) ? updated : updated[0], error: null };
  }

  async update(data: any) {
    const store = getMockStore();
    const key = `ecopilot_table_${this.table}`;
    const records = JSON.parse(store.getItem(key) || '[]');
    
    let updatedCount = 0;
    const newRecords = records.map((record: any) => {
      if (this.filterCol && record[this.filterCol] === this.filterVal) {
        updatedCount++;
        return { ...record, ...data, updated_at: new Date().toISOString() };
      }
      return record;
    });
    
    store.setItem(key, JSON.stringify(newRecords));
    return { data: null, error: null };
  }

  async delete() {
    const store = getMockStore();
    const key = `ecopilot_table_${this.table}`;
    const records = JSON.parse(store.getItem(key) || '[]');
    
    const newRecords = records.filter((record: any) => {
      if (this.filterCol && record[this.filterCol] === this.filterVal) {
        return false;
      }
      return true;
    });
    
    store.setItem(key, JSON.stringify(newRecords));
    return { data: null, error: null };
  }

  private execute(single: boolean = false) {
    const store = getMockStore();
    const key = `ecopilot_table_${this.table}`;
    let records = JSON.parse(store.getItem(key) || '[]');
    
    if (this.filterCol) {
      records = records.filter((r: any) => String(r[this.filterCol!]) === String(this.filterVal));
    }

    if (this.orderByCol) {
      records.sort((a: any, b: any) => {
        const valA = a[this.orderByCol!];
        const valB = b[this.orderByCol!];
        if (valA < valB) return this.orderAsc ? -1 : 1;
        if (valA > valB) return this.orderAsc ? 1 : -1;
        return 0;
      });
    }

    if (this.limitVal !== null) {
      records = records.slice(0, this.limitVal);
    }

    if (single) {
      return { data: records.length > 0 ? records[0] : null, error: null };
    }
    return { data: records, error: null };
  }
}

// Mock client
const mockSupabaseClient = {
  auth: {
    getSession: async () => {
      const store = getMockStore();
      const sessionStr = store.getItem('ecopilot_session');
      if (sessionStr) {
        const session = JSON.parse(sessionStr);
        return { data: { session }, error: null };
      }
      return { data: { session: null }, error: null };
    },
    getUser: async () => {
      const store = getMockStore();
      const sessionStr = store.getItem('ecopilot_session');
      if (sessionStr) {
        const session = JSON.parse(sessionStr);
        return { data: { user: session.user }, error: null };
      }
      return { data: { user: null }, error: null };
    },
    signInWithPassword: async ({ email, password }: any) => {
      const store = getMockStore();
      const mockUser = {
        id: 'mock-user-123',
        email: email || 'eco-traveler@ecopilot.ai',
        user_metadata: { full_name: 'EcoPilot Pioneer' }
      };
      const mockSession = {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_in: 3600,
        token_type: 'bearer',
        user: mockUser
      };
      
      store.setItem('ecopilot_session', JSON.stringify(mockSession));
      seedMockData(mockUser.id);
      
      return { data: { session: mockSession, user: mockUser }, error: null };
    },
    signUp: async ({ email, password, options }: any) => {
      const store = getMockStore();
      const fullName = options?.data?.full_name || 'EcoPilot Pioneer';
      const mockUser = {
        id: 'mock-user-' + Math.random().toString(36).substring(2, 9),
        email: email || 'new-user@ecopilot.ai',
        user_metadata: { full_name: fullName }
      };
      const mockSession = {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_in: 3600,
        token_type: 'bearer',
        user: mockUser
      };
      
      store.setItem('ecopilot_session', JSON.stringify(mockSession));
      seedMockData(mockUser.id);

      return { data: { session: mockSession, user: mockUser }, error: null };
    },
    signInWithOAuth: async ({ provider, options }: any) => {
      const store = getMockStore();
      const mockUser = {
        id: 'mock-google-user',
        email: 'google-eco-pilot@gmail.com',
        user_metadata: { full_name: 'Google EcoPilot Explorer' }
      };
      const mockSession = {
        access_token: 'mock-oauth-token',
        refresh_token: 'mock-oauth-refresh-token',
        expires_in: 3600,
        token_type: 'bearer',
        user: mockUser
      };
      
      store.setItem('ecopilot_session', JSON.stringify(mockSession));
      seedMockData(mockUser.id);

      if (isBrowser && options?.redirectTo) {
        window.location.href = options.redirectTo;
      }
      return { data: { session: mockSession, user: mockUser }, error: null };
    },
    signOut: async () => {
      const store = getMockStore();
      store.removeItem('ecopilot_session');
      store.removeItem('ecopilot_demo_mode');
      return { error: null };
    }
  },
  from: (table: string) => {
    return new MockQueryBuilder(table);
  }
};

const realSupabaseClient = !isConfigMock 
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Helper to determine active client dynamically
const getSupabaseClient = () => {
  const dynamicIsMock = isConfigMock || (isBrowser && localStorage.getItem('ecopilot_demo_mode') === 'true');
  return dynamicIsMock ? (mockSupabaseClient as any) : realSupabaseClient;
};

/** Browser client proxy — respects Dynamic Demo Mode switching */
export const supabase = new Proxy({}, {
  get(target, prop) {
    const client = getSupabaseClient();
    return (client as any)[prop];
  }
}) as any;

/** Server-side client factory */
export function createServerSupabaseClient() {
  const dynamicIsMock = isConfigMock || (isBrowser && localStorage.getItem('ecopilot_demo_mode') === 'true');
  if (dynamicIsMock) {
    return mockSupabaseClient as any;
  }
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set. Required for server functions.');
  }
  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export type { Database };
