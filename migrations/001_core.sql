CREATE TABLE users (
  id serial PRIMARY KEY, email text UNIQUE NOT NULL, name text NOT NULL,
  role text NOT NULL CHECK(role IN ('student','company')),
  salt text NOT NULL, hash bytea NOT NULL, learning jsonb NOT NULL DEFAULT '{}'
);
CREATE TABLE sessions (
  sid text PRIMARY KEY, uid integer REFERENCES users NOT NULL, expires timestamptz NOT NULL
);
CREATE TABLE resets (
  digest text PRIMARY KEY, uid integer UNIQUE REFERENCES users NOT NULL, expires timestamptz NOT NULL
);
CREATE TABLE attempts (
  id serial PRIMARY KEY, student integer REFERENCES users NOT NULL, task text NOT NULL,
  passed integer NOT NULL, total integer NOT NULL CHECK(total>0 AND passed BETWEEN 0 AND total),
  created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX student_attempts ON attempts(student,task,id DESC);
CREATE TABLE briefs (
  id serial PRIMARY KEY, owner integer REFERENCES users NOT NULL, task text NOT NULL,
  title text NOT NULL, question text NOT NULL, open boolean NOT NULL DEFAULT true
);
CREATE TABLE submissions (
  id serial PRIMARY KEY, brief integer REFERENCES briefs NOT NULL, student integer REFERENCES users NOT NULL,
  code text NOT NULL, explanation text NOT NULL, status text NOT NULL DEFAULT 'Pending',
  feedback text NOT NULL DEFAULT '', revision integer NOT NULL DEFAULT 1, updated timestamptz NOT NULL DEFAULT now(),
  report jsonb NOT NULL, UNIQUE(brief,student)
);
CREATE TABLE versions (
  submission integer REFERENCES submissions NOT NULL, revision integer NOT NULL, code text NOT NULL,
  explanation text NOT NULL, feedback text NOT NULL, report jsonb NOT NULL, PRIMARY KEY(submission,revision)
);
