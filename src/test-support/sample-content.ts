import type { Pool } from "pg";

/**
 * Two people. Ana has a work space with Claude (may save)
 * and Grok (may only read), and a personal space. Ben has
 * one space of his own.
 */
export async function addSampleContent(
  owner: Pool,
): Promise<void> {
  await owner.query(String.raw`
    insert into auth."user" (id, name, email, "emailVerified", time_zone) values
      ('u_ana', 'Ana', 'ana@example.com', true, 'Asia/Kolkata'),
      ('u_ben', 'Ben', 'ben@example.com', true, null);
    insert into content.spaces (id, owner_id, name) values
      ('s_work', 'u_ana', 'Work'),
      ('s_home', 'u_ana', 'Personal'),
      ('s_ben', 'u_ben', 'Work');
    insert into content.projects (id, space_id) values
      ('p_app', 's_work'), ('p_trip', 's_home'), ('p_ben', 's_ben');
    insert into content.project_names values
      ('s_work', 'court app', 'Court App', 'p_app', true),
      ('s_home', 'trip', 'Trip', 'p_trip', true),
      ('s_ben', 'secret', 'Secret', 'p_ben', true);
    insert into content.connections (id, person_id, kind, label, key_hash) values
      ('c_claude', 'u_ana', 'assistant', 'Claude', null),
      ('c_grok', 'u_ana', 'assistant', 'Grok', null),
      ('c_key', 'u_ana', 'session_key', 'Claude Code', '\x01');
    insert into content.connection_spaces values
      ('c_claude', 's_work', true),
      ('c_grok', 's_work', false),
      ('c_key', 's_work', false);
    insert into content.facts
      (id, space_id, project_id, about_person, kind, body, body_key, words, saved_by, source_label) values
      ('f_launch', 's_work', 'p_app', null, 'decision', 'Launch is on 15 March 2027', 'launch is on 15 march 2027', '{launch,15,march,2027}', 'u_ana', 'Claude'),
      ('f_trip', 's_home', 'p_trip', null, 'decision', 'Flying to Goa in May', 'flying to goa in may', '{flying,goa,may}', 'u_ana', 'Claude'),
      ('f_ben', 's_ben', 'p_ben', null, 'decision', 'Ben private plan', 'ben private plan', '{ben,private,plan}', 'u_ben', 'Claude'),
      ('f_preference', 's_work', null, 'u_ana', 'preference', 'Prefers short answers', 'prefers short answers', '{prefers,short,answers}', 'u_ana', 'Claude');
  `);
}

export const ANA = {
  kind: "person",
  personId: "u_ana",
} as const;
export const BEN = {
  kind: "person",
  personId: "u_ben",
} as const;
export const CLAUDE = {
  kind: "connection",
  connectionId: "c_claude",
} as const;
export const GROK = {
  kind: "connection",
  connectionId: "c_grok",
} as const;

/** Deleting the people deletes everything they own. */
export async function removeContent(
  owner: Pool,
): Promise<void> {
  await owner.query('delete from auth."user"');
}
