// Stub file to prevent build errors for files importing legacy Supabase client
// This allows the application to build while we migrate remaining routes to Firebase/Firestore

const supabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        single: async () => ({
          data: null,
          error: "Migration in progress: Supabase client removed",
        }),
        order: async () => ({ data: [], error: "Migration in progress" }),
      }),
      insert: async () => ({ data: null, error: "Migration in progress" }),
      update: async () => ({ data: null, error: "Migration in progress" }),
      delete: async () => ({ data: null, error: "Migration in progress" }),
    }),
    insert: async () => ({ data: null, error: "Migration in progress" }),
    upload: async () => ({ data: null, error: "Migration in progress" }),
    getPublicUrl: () => ({ data: { publicUrl: "" } }),
    createSignedUrl: async () => ({ data: { signedUrl: "" }, error: null }),
  }),
  storage: {
    from: () => ({
      upload: async () => ({ data: null, error: "Migration in progress" }),
      getPublicUrl: () => ({ data: { publicUrl: "" } }),
      createSignedUrl: async () => ({ data: { signedUrl: "" }, error: null }),
    }),
  },
  rpc: async () => ({ data: null, error: "Migration in progress" }),
  auth: {
    getUser: async () => ({
      data: { user: null },
      error: "Migration in progress",
    }),
  },
};

export default supabase;
