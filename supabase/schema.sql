create extension if not exists "uuid-ossp";

create table if not exists teachers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text unique,
  created_at timestamp with time zone default now()
);

create table if not exists students (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamp with time zone default now()
);

create table if not exists subjects (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  created_at timestamp with time zone default now()
);

create table if not exists topics (
  id uuid primary key default uuid_generate_v4(),
  subject_id uuid references subjects(id) on delete cascade,
  name text not null,
  created_at timestamp with time zone default now(),
  unique(subject_id, name)
);

create table if not exists quizzes (
  id uuid primary key default uuid_generate_v4(),
  teacher_id uuid references teachers(id) on delete set null,
  subject_id uuid references subjects(id) on delete set null,
  title text,
  status text default 'draft',
  total_questions integer not null,
  config jsonb not null,
  created_at timestamp with time zone default now()
);

create table if not exists quiz_questions (
  id uuid primary key default uuid_generate_v4(),
  quiz_id uuid references quizzes(id) on delete cascade,
  topic_id uuid references topics(id) on delete set null,
  type text not null,
  question text not null,
  options jsonb,
  answer text not null,
  created_at timestamp with time zone default now()
);

create table if not exists quiz_attempts (
  id uuid primary key default uuid_generate_v4(),
  quiz_id uuid references quizzes(id) on delete cascade,
  student_id uuid references students(id) on delete set null,
  score integer not null,
  time_taken integer,
  completed boolean default true,
  created_at timestamp with time zone default now()
);

create table if not exists quiz_answers (
  id uuid primary key default uuid_generate_v4(),
  attempt_id uuid references quiz_attempts(id) on delete cascade,
  question_id uuid references quiz_questions(id) on delete cascade,
  answer text,
  is_correct boolean,
  created_at timestamp with time zone default now()
);

create table if not exists analytics (
  id uuid primary key default uuid_generate_v4(),
  quiz_id uuid references quizzes(id) on delete cascade,
  metrics jsonb not null,
  generated_at timestamp with time zone default now()
);
