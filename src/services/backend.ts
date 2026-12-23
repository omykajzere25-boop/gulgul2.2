import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  FirestoreUserProfile,
  StudentWorkRecord,
  TeacherStudentEntry,
  UserProgress,
  UserRole,
  WorkAnswerItem,
  WorkCategory,
} from '../types/curriculum';
import { D, L, emptyProgress, lessonNum, makeWorkId, scoreToGrade } from '../utils/storage';

export const ADMIN_EMAILS = new Set(['starzizi909@gmail.com', 'omykajzere25@gmail.com']);

const VALID_CATEGORIES = new Set<WorkCategory>([
  'selftest',
  'task',
  'case',
  'lab',
  'creative',
  'diagnostic',
]);

function sanitizeStr(value: string, maxLen: number, fallback: string): string {
  const cleaned = value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

function sanitizeOptionalStr(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function toStringKeyRecord<T>(rec: Record<number, T>): Record<string, T> {
  const out: Record<string, T> = {};
  Object.entries(rec).forEach(([k, v]) => {
    out[String(k)] = v;
  });
  return out;
}

function toNumberKeyRecord<T>(rec: unknown): Record<number, T> {
  const out: Record<number, T> = {};
  if (!rec || typeof rec !== 'object') return out;
  Object.entries(rec as Record<string, T>).forEach(([k, v]) => {
    const num = Number(k);
    if (Number.isFinite(num)) out[num] = v;
  });
  return out;
}

function sanitizeWorkRecord(raw: unknown, fallbackId: string): StudentWorkRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const lessonIndex = Number.isFinite(Number(r.lessonIndex)) ? Math.round(Number(r.lessonIndex)) : 0;
  const workKey = sanitizeStr(String(r.workKey || fallbackId), 64, fallbackId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const id = sanitizeStr(String(r.id || makeWorkId(lessonIndex, workKey)), 80, fallbackId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const rawType = typeof r.workType === 'string' && VALID_CATEGORIES.has(r.workType as WorkCategory)
    ? (r.workType as WorkCategory)
    : 'task';

  const rawItems = Array.isArray(r.items) ? r.items.slice(0, 15) : [];
  const items: WorkAnswerItem[] = rawItems
    .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
    .map((item) => ({
      q: sanitizeOptionalStr(item.q, 240) || 'Тапсырма',
      a: sanitizeOptionalStr(item.a, 400) || '—',
      ...(typeof item.c === 'string' && item.c.trim() ? { c: sanitizeOptionalStr(item.c, 320) } : {}),
      ...(typeof item.ok === 'boolean' ? { ok: item.ok } : {}),
      ...(Number.isFinite(Number(item.xp)) ? { xp: Math.max(0, Math.round(Number(item.xp))) } : {}),
    }));

  const score = Math.max(0, Math.min(100, Math.round(Number(r.score) || 0)));
  const earnedXp = Math.max(0, Math.min(500, Math.round(Number(r.earnedXp) || 0)));
  const autoGrade = Number.isFinite(Number(r.autoGrade))
    ? Math.max(2, Math.min(5, Math.round(Number(r.autoGrade))))
    : scoreToGrade(score);

  const teacherScore =
    r.teacherScore !== undefined && r.teacherScore !== null && Number.isFinite(Number(r.teacherScore))
      ? Math.max(0, Math.min(100, Math.round(Number(r.teacherScore))))
      : undefined;
  const teacherGrade =
    r.teacherGrade !== undefined && r.teacherGrade !== null && Number.isFinite(Number(r.teacherGrade))
      ? Math.max(2, Math.min(5, Math.round(Number(r.teacherGrade))))
      : undefined;

  const status = r.status === 'graded' || teacherGrade !== undefined ? 'graded' : 'submitted';

  return {
    id,
    lessonIndex,
    lessonCode: sanitizeOptionalStr(r.lessonCode, 20) || (lessonIndex >= 0 ? lessonNum(lessonIndex) : 'Жалпы'),
    lessonTitle: sanitizeOptionalStr(r.lessonTitle, 160) || (L[lessonIndex]?.t.split('.')[0] || 'Платформа жұмысы'),
    workKey,
    workType: rawType,
    workTitle: sanitizeOptionalStr(r.workTitle, 160) || 'Тапсырма',
    summaryAnswer: sanitizeOptionalStr(r.summaryAnswer, 1200),
    items,
    score,
    earnedXp,
    autoGrade,
    ...(teacherScore !== undefined ? { teacherScore } : {}),
    ...(teacherGrade !== undefined ? { teacherGrade } : {}),
    ...(typeof r.teacherComment === 'string' && r.teacherComment.trim()
      ? { teacherComment: sanitizeOptionalStr(r.teacherComment, 600) }
      : {}),
    ...(typeof r.gradedBy === 'string' && r.gradedBy.trim()
      ? { gradedBy: sanitizeOptionalStr(r.gradedBy, 128) }
      : {}),
    ...(typeof r.gradedByName === 'string' && r.gradedByName.trim()
      ? { gradedByName: sanitizeOptionalStr(r.gradedByName, 120) }
      : {}),
    ...(Number.isFinite(Number(r.gradedAt)) ? { gradedAt: Number(r.gradedAt) } : {}),
    submittedAt: Number.isFinite(Number(r.submittedAt)) ? Number(r.submittedAt) : Date.now(),
    status,
  };
}

function serializeWorkForFirestore(work: StudentWorkRecord): Record<string, unknown> {
  const safe = sanitizeWorkRecord(work, work.id) || work;
  const payload: Record<string, unknown> = {
    id: safe.id,
    lessonIndex: safe.lessonIndex,
    lessonCode: safe.lessonCode,
    lessonTitle: safe.lessonTitle,
    workKey: safe.workKey,
    workType: safe.workType,
    workTitle: safe.workTitle,
    summaryAnswer: safe.summaryAnswer,
    items: safe.items.slice(0, 15).map((item) => {
      const entry: Record<string, unknown> = { q: item.q, a: item.a };
      if (item.c !== undefined) entry.c = item.c;
      if (item.ok !== undefined) entry.ok = item.ok;
      if (item.xp !== undefined) entry.xp = item.xp;
      return entry;
    }),
    score: safe.score,
    earnedXp: safe.earnedXp,
    autoGrade: safe.autoGrade,
    submittedAt: safe.submittedAt,
    status: safe.status,
  };
  if (safe.teacherScore !== undefined) payload.teacherScore = safe.teacherScore;
  if (safe.teacherGrade !== undefined) payload.teacherGrade = safe.teacherGrade;
  if (safe.teacherComment) payload.teacherComment = safe.teacherComment;
  if (safe.gradedBy) payload.gradedBy = safe.gradedBy;
  if (safe.gradedByName) payload.gradedByName = safe.gradedByName;
  if (safe.gradedAt !== undefined) payload.gradedAt = safe.gradedAt;
  return payload;
}

export function parseCloudProgressData(data: Record<string, unknown>): UserProgress {
  const rawAns = data.ans && typeof data.ans === 'object' ? (data.ans as Record<string, unknown>) : {};
  const ans: Record<string, number> = {};
  const works: Record<string, StudentWorkRecord> = {};

  Object.entries(rawAns).forEach(([k, v]) => {
    if (k.startsWith('w_') && v && typeof v === 'object') {
      const workId = k.slice(2);
      const parsed = sanitizeWorkRecord(v, workId);
      if (parsed) works[parsed.id] = parsed;
    } else if (typeof v === 'number' && Number.isFinite(v)) {
      ans[k] = v;
    }
  });

  return {
    done: toNumberKeyRecord<number>(data.done),
    ans,
    pts: Number.isFinite(Number(data.pts)) ? Number(data.pts) : 0,
    cr: toNumberKeyRecord<string>(data.cr),
    st: toNumberKeyRecord<number>(data.st),
    works,
  };
}

function buildAnsMapForFirestore(progress: UserProgress): Record<string, unknown> {
  const merged: Record<string, unknown> = {};
  const flagEntries = Object.entries(progress.ans || {}).filter(
    ([k, v]) => !k.startsWith('w_') && typeof v === 'number' && Number.isFinite(v)
  );
  flagEntries.slice(0, 720).forEach(([k, v]) => {
    merged[k] = v;
  });

  const workList = Object.values(progress.works || {})
    .sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0))
    .slice(0, 220);

  workList.forEach((w) => {
    const safeId = w.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    merged[`w_${safeId}`] = serializeWorkForFirestore({ ...w, id: safeId });
  });

  return merged;
}

/**
 * Combines explicit `progress.works` submissions with legacy `st`, `cr`, and `ans` flags
 * so teachers always see submitted work, answers, scores, and grades even for older data.
 */
export function buildStudentWorkList(progress: UserProgress): StudentWorkRecord[] {
  const map = new Map<string, StudentWorkRecord>();

  Object.values(progress.works || {}).forEach((w) => {
    map.set(w.id, w);
  });

  // Legacy self-test scores (`st`)
  Object.entries(progress.st || {}).forEach(([idxStr, pct]) => {
    const idx = Number(idxStr);
    if (!Number.isFinite(idx) || !L[idx]) return;
    const id = makeWorkId(idx, 'selftest');
    if (!map.has(id)) {
      const score = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      map.set(id, {
        id,
        lessonIndex: idx,
        lessonCode: lessonNum(idx),
        lessonTitle: L[idx].t.split('.')[0],
        workKey: 'selftest',
        workType: 'selftest',
        workTitle: `${lessonNum(idx)} · Сабақ тесті (10 сұрақ)`,
        summaryAnswer: `Автоматты тексерілген тест нәтижесі: ${score}%`,
        items: [
          {
            q: `${lessonNum(idx)} қорытынды өзін-өзі тексеру тесті`,
            a: `Жиналған нәтиже: ${score}% (${score >= 70 ? 'Өтті' : 'Қайталау қажет'})`,
            ok: score >= 70,
            xp: progress.done[idx] ? 50 : 0,
          },
        ],
        score,
        earnedXp: progress.done[idx] ? 50 : 0,
        autoGrade: scoreToGrade(score),
        submittedAt: 0,
        status: 'submitted',
      });
    }
  });

  // Legacy creative reflections (`cr`)
  Object.entries(progress.cr || {}).forEach(([idxStr, text]) => {
    const idx = Number(idxStr);
    if (!Number.isFinite(idx) || !L[idx] || !String(text || '').trim()) return;
    const id = makeWorkId(idx, 'creative');
    if (!map.has(id)) {
      const cleanText = String(text).trim();
      map.set(id, {
        id,
        lessonIndex: idx,
        lessonCode: lessonNum(idx),
        lessonTitle: L[idx].t.split('.')[0],
        workKey: 'creative',
        workType: 'creative',
        workTitle: `${lessonNum(idx)} · Шығармашылық жазбаша жұмыс`,
        summaryAnswer: cleanText,
        items: [
          {
            q: `«${L[idx].tm.split('|')[0]}» тақырыбы бойынша өмірлік мысал (3–5 сөйлем)`,
            a: cleanText,
          },
        ],
        score: 100,
        earnedXp: 0,
        autoGrade: 5,
        submittedAt: 0,
        status: 'submitted',
      });
    }
  });

  // Legacy answered task keys (`ans`) if no detailed work exists for that specific key
  const legacyByLesson = new Map<number, WorkAnswerItem[]>();
  Object.entries(progress.ans || {}).forEach(([rawKey, val]) => {
    if (!val || rawKey.startsWith('w_')) return;
    const colon = rawKey.indexOf(':');
    if (colon < 0) return;
    const lessonIdx = Number(rawKey.slice(0, colon));
    const key = rawKey.slice(colon + 1);
    if (!Number.isFinite(lessonIdx)) return;

    const directId = makeWorkId(lessonIdx, key);
    const groupedTasksId = makeWorkId(lessonIdx, 'tasks');
    if (map.has(directId)) return;
    if (/^[tfeg]\d+$|^m$/.test(key) && map.has(groupedTasksId)) return;

    const bank = D.TK[lessonIdx];
    let qLabel = `${key} тапсырмасы`;
    let ansLabel = 'Дұрыс орындалды';
    if (bank) {
      if (key.startsWith('t')) {
        const q = bank.t[Number(key.slice(1))];
        if (q) {
          qLabel = q[0];
          ansLabel = q[1][q[2]] || ansLabel;
        }
      } else if (key.startsWith('f')) {
        const q = bank.f[Number(key.slice(1))];
        if (q) {
          qLabel = q[0];
          ansLabel = q[1] ? 'Дұрыс' : 'Бұрыс';
        }
      } else if (key.startsWith('e')) {
        const q = bank.e[Number(key.slice(1))];
        if (q) {
          qLabel = 'Қатесіз сөйлемді таңдау';
          ansLabel = q[1];
        }
      } else if (key.startsWith('g')) {
        const q = bank.g[Number(key.slice(1))];
        if (q) {
          qLabel = q[0];
          ansLabel = q[1];
        }
      } else if (key === 'm') {
        qLabel = 'Терминдерді сәйкестендіру';
        ansLabel = `${bank.m.length} жұп толық сәйкестендірілді`;
      } else if (key === 'lb') {
        qLabel = 'Виртуалды зертханалық жұмыс';
      } else if (key === 'pr') {
        qLabel = 'Жұп табу тренажері';
      } else if (key === 'sw') {
        qLabel = 'Блиц-баптау тексерісі';
      }
    }

    const list = legacyByLesson.get(lessonIdx) || [];
    list.push({ q: qLabel, a: ansLabel, ok: true });
    legacyByLesson.set(lessonIdx, list);
  });

  legacyByLesson.forEach((items, lessonIdx) => {
    const id = makeWorkId(lessonIdx, 'legacy_tasks');
    if (map.has(id)) return;
    const code = lessonIdx >= 0 && L[lessonIdx] ? lessonNum(lessonIdx) : 'Жалпы';
    const title = lessonIdx >= 0 && L[lessonIdx] ? L[lessonIdx].t.split('.')[0] : 'Интерактивті тапсырмалар';
    map.set(id, {
      id,
      lessonIndex: lessonIdx,
      lessonCode: code,
      lessonTitle: title,
      workKey: 'legacy_tasks',
      workType: 'task',
      workTitle: `${code} · Орындалған тапсырмалар (${items.length})`,
      summaryAnswer: `${items.length} интерактивті тапсырма дұрыс орындалды`,
      items,
      score: 100,
      earnedXp: items.length * 10,
      autoGrade: 5,
      submittedAt: 0,
      status: 'submitted',
    });
  });

  return Array.from(map.values()).sort(
    (a, b) => (b.submittedAt || 0) - (a.submittedAt || 0) || a.lessonIndex - b.lessonIndex
  );
}

export async function checkIsAdmin(
  uid: string,
  email?: string | null,
  emailVerified?: boolean | null
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && ADMIN_EMAILS.has(email.toLowerCase())) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<FirestoreUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid || uid),
      name: String(data.name || ''),
      group: String(data.group || ''),
      role: data.role === 't' ? 't' : 's',
      pts: Number.isFinite(Number(data.pts)) ? Number(data.pts) : 0,
      doneCount: Number.isFinite(Number(data.doneCount)) ? Number(data.doneCount) : 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfileAndInit(params: {
  uid: string;
  email: string;
  name: string;
  group: string;
  role: UserRole;
  isAdminUser: boolean;
}): Promise<FirestoreUserProfile> {
  const safeName = sanitizeStr(params.name, 120, 'Пайдаланушы');
  const safeGroup = sanitizeStr(params.group, 40, params.role === 't' ? 'Педагог' : 'Жалпы');
  const safeRole: UserRole = params.isAdminUser && params.role === 't' ? 't' : 's';
  const safeEmail = sanitizeStr(params.email, 200, 'user@example.com');

  const userPath = `users/${params.uid}`;
  const privatePath = `users/${params.uid}/private/info`;
  const progressPath = `progress/${params.uid}`;

  try {
    const userRef = doc(db, 'users', params.uid);
    const existing = await getDoc(userRef);

    if (!existing.exists()) {
      await setDoc(userRef, {
        uid: params.uid,
        name: safeName,
        group: safeGroup,
        role: safeRole,
        pts: 0,
        doneCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const updatePayload: Record<string, unknown> = {
        name: safeName,
        group: safeGroup,
        updatedAt: serverTimestamp(),
      };
      if (params.isAdminUser) {
        updatePayload.role = safeRole;
      }
      await updateDoc(userRef, updatePayload);
    }

    const privRef = doc(db, 'users', params.uid, 'private', 'info');
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      await setDoc(privRef, {
        uid: params.uid,
        email: safeEmail,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(privRef, {
        email: safeEmail,
        updatedAt: serverTimestamp(),
      });
    }

    const progRef = doc(db, 'progress', params.uid);
    const progSnap = await getDoc(progRef);
    if (!progSnap.exists()) {
      await setDoc(progRef, {
        uid: params.uid,
        done: {},
        ans: {},
        pts: 0,
        cr: {},
        st: {},
        updatedAt: serverTimestamp(),
      });
    }

    const updated = await fetchUserProfile(params.uid);
    return (
      updated || {
        uid: params.uid,
        name: safeName,
        group: safeGroup,
        role: safeRole,
        pts: 0,
        doneCount: 0,
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} / ${privatePath} / ${progressPath}`);
  }
}

export async function fetchCloudProgress(uid: string): Promise<UserProgress> {
  const path = `progress/${uid}`;
  try {
    const ref = doc(db, 'progress', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid,
        done: {},
        ans: {},
        pts: 0,
        cr: {},
        st: {},
        updatedAt: serverTimestamp(),
      });
      return emptyProgress();
    }
    return parseCloudProgressData(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncCloudProgress(uid: string, progress: UserProgress): Promise<void> {
  const safePts = Math.max(0, Math.min(100000, Math.round(progress.pts || 0)));
  const doneKeys = Object.keys(progress.done || {});
  const safeDoneCount = Math.max(0, Math.min(60, doneKeys.length));
  const safeDone = toStringKeyRecord(progress.done || {});
  const safeCr = toStringKeyRecord(progress.cr || {});
  const safeSt = toStringKeyRecord(progress.st || {});
  const safeAns = buildAnsMapForFirestore(progress);

  const progPath = `progress/${uid}`;
  try {
    const progRef = doc(db, 'progress', uid);
    const progSnap = await getDoc(progRef);
    if (!progSnap.exists()) {
      await setDoc(progRef, {
        uid,
        done: safeDone,
        ans: safeAns,
        pts: safePts,
        cr: safeCr,
        st: safeSt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(progRef, {
        done: safeDone,
        ans: safeAns,
        pts: safePts,
        cr: safeCr,
        st: safeSt,
        updatedAt: serverTimestamp(),
      });
    }

    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      pts: safePts,
      doneCount: safeDoneCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, progPath);
  }
}

export async function resetCloudProgress(uid: string): Promise<void> {
  const progPath = `progress/${uid}`;
  try {
    await updateDoc(doc(db, 'progress', uid), {
      done: {},
      ans: {},
      pts: 0,
      cr: {},
      st: {},
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', uid), {
      pts: 0,
      doneCount: 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, progPath);
  }
}

export async function fetchStudentsForTeacher(maxRows = 100): Promise<FirestoreUserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(maxRows));
    const snap = await getDocs(q);
    const list: FirestoreUserProfile[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.role === 's') {
        list.push({
          uid: String(data.uid || docSnap.id),
          name: String(data.name || ''),
          group: String(data.group || ''),
          role: 's',
          pts: Number.isFinite(Number(data.pts)) ? Number(data.pts) : 0,
          doneCount: Number.isFinite(Number(data.doneCount)) ? Number(data.doneCount) : 0,
        });
      }
    });
    return list.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchTeacherDashboardData(maxRows = 120): Promise<TeacherStudentEntry[]> {
  const usersPath = 'users';
  const progressPath = 'progress';
  try {
    const [usersSnap, progressSnap] = await Promise.all([
      getDocs(query(collection(db, usersPath), limit(maxRows))),
      getDocs(query(collection(db, progressPath), limit(maxRows))),
    ]);

    const progressMap = new Map<string, UserProgress>();
    progressSnap.forEach((docSnap) => {
      progressMap.set(docSnap.id, parseCloudProgressData(docSnap.data() as Record<string, unknown>));
    });

    const entries: TeacherStudentEntry[] = [];
    usersSnap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.role !== 's') return;
      const uid = String(data.uid || docSnap.id);
      const profile: FirestoreUserProfile = {
        uid,
        name: String(data.name || ''),
        group: String(data.group || ''),
        role: 's',
        pts: Number.isFinite(Number(data.pts)) ? Number(data.pts) : 0,
        doneCount: Number.isFinite(Number(data.doneCount)) ? Number(data.doneCount) : 0,
      };
      const progress = progressMap.get(uid) || emptyProgress();
      const works = buildStudentWorkList(progress);
      entries.push({ profile, progress, works });
    });

    return entries.sort(
      (a, b) =>
        a.profile.group.localeCompare(b.profile.group) ||
        a.profile.name.localeCompare(b.profile.name)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `${usersPath} / ${progressPath}`);
  }
}

export async function gradeStudentWorkOnCloud(params: {
  studentUid: string;
  work: StudentWorkRecord;
  teacherScore: number;
  teacherGrade: number;
  teacherComment: string;
  gradedByUid: string;
  gradedByName: string;
}): Promise<StudentWorkRecord> {
  const safeId = params.work.id.replace(/[^a-zA-Z0-9_-]/g, '_');
  const gradedWork: StudentWorkRecord = {
    ...params.work,
    id: safeId,
    teacherScore: Math.max(0, Math.min(100, Math.round(params.teacherScore))),
    teacherGrade: Math.max(2, Math.min(5, Math.round(params.teacherGrade))),
    teacherComment: sanitizeOptionalStr(params.teacherComment, 600),
    gradedBy: params.gradedByUid,
    gradedByName: sanitizeStr(params.gradedByName, 120, 'Оқытушы'),
    gradedAt: Date.now(),
    status: 'graded',
  };

  const progPath = `progress/${params.studentUid}`;
  try {
    const progRef = doc(db, 'progress', params.studentUid);
    await updateDoc(progRef, {
      [`ans.w_${safeId}`]: serializeWorkForFirestore(gradedWork),
      updatedAt: serverTimestamp(),
    });
    return gradedWork;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, progPath);
  }
}

export async function grantTeacherRoleByUid(targetUid: string, grantedByUid: string): Promise<void> {
  const cleanUid = targetUid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('Жарамсыз UID форматы.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      grantedBy: grantedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
