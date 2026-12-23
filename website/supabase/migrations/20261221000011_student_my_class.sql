-- Student My Class: RLS policies and indexes for fast student queries

-- ── Students can read their own group memberships ───────────────────────────
-- (Already covered by gm_self on group_members for SELECT using user_id = auth.uid())
-- Verify assign_student_read covers non-draft assignments via is_member()

-- ── Students can read groups they belong to ──────────────────────────────────
-- (Already covered by groups_member_read: exists select from group_members where group_id = id and user_id = auth.uid())

-- ── Students can read teacher profiles (for class header) ───────────────────
-- (Already covered by profiles_public_read: SELECT USING (true))

-- ── Students can insert their own group_members row (for join class) ─────────
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'group_members' AND policyname = 'gm_student_self_insert'
  ) THEN
    CREATE POLICY gm_student_self_insert ON group_members FOR INSERT
      WITH CHECK (user_id = auth.uid() AND role = 'student');
  END IF;
END $$;

-- ── Indexes for fast student My Class data fetch ─────────────────────────────
CREATE INDEX IF NOT EXISTS idx_gm_user_student
  ON group_members (user_id) WHERE role = 'student';

CREATE INDEX IF NOT EXISTS idx_assign_group_draft
  ON assignments (group_id, is_draft)
  WHERE is_draft = false;

CREATE INDEX IF NOT EXISTS idx_lp_user_completed
  ON lesson_progress (user_id) WHERE completed = true;
