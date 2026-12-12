'use client';

import {
  BookMarked,
  BookOpen,
  Building2,
  Calculator,
  ClipboardPen,
  Crown,
  Flag,
  FlaskConical,
  Landmark,
  Leaf,
  Magnet,
  MessageSquare,
  Microscope,
  Monitor,
  Palette,
  PenLine,
  Ruler,
  Shield,
  Tent,
  Trophy,
  User,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { UserRole } from '@/domain/entities/classHub';

interface RoleIconProps {
  role: UserRole;
  className?: string;
}

export function RoleIcon({ role, className = 'w-4 h-4' }: RoleIconProps) {
  switch (role) {
    case 'ketua':
      return <Crown className={className} />;
    case 'bendahara':
      return <Wallet className={className} />;
    case 'sekretaris':
      return <ClipboardPen className={className} />;
    case 'siswa':
    default:
      return <User className={className} />;
  }
}

export function stripLeadingEmoji(text: string): string {
  return text.replace(/^[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\s]+/gu, '').trim();
}

interface SubjectTagIconProps {
  subject: string;
  tag: string;
  className?: string;
}

export function SubjectTagIcon({
  subject,
  tag,
  className = 'w-3 h-3',
}: SubjectTagIconProps) {
  const s = subject.toLowerCase();
  const t = tag.toLowerCase();

  if (s.includes('upacara')) return <Flag className={className} />;
  if (s.includes('matematika lanjut')) return <Ruler className={className} />;
  if (s.includes('matematika')) return <Calculator className={className} />;
  if (s.includes('fisika') && t.includes('lab')) return <Zap className={className} />;
  if (s.includes('fisika')) return <Magnet className={className} />;
  if (s.includes('al-islam') || t.includes('qur')) return <BookOpen className={className} />;
  if (s.includes('kimia')) return <FlaskConical className={className} />;
  if (s.includes('bahasa inggris')) return <MessageSquare className={className} />;
  if (s.includes('biologi') && t.includes('lab')) return <Microscope className={className} />;
  if (s.includes('biologi')) return <Leaf className={className} />;
  if (s.includes('sejarah')) return <Landmark className={className} />;
  if (s.includes('pjok') || s.includes('olahraga')) return <Trophy className={className} />;
  if (s.includes('bahasa indonesia')) return <PenLine className={className} />;
  if (s.includes('informatika') || t.includes('komputer')) return <Monitor className={className} />;
  if (s.includes('bahasa arab') || s.includes('kajian') || t.includes('masjid')) {
    return <Building2 className={className} />;
  }
  if (s.includes('ppkn')) return <Shield className={className} />;
  if (s.includes('seni')) return <Palette className={className} />;
  if (s.includes('ekstra') || s.includes('pramuka')) return <Tent className={className} />;
  if (s.includes('klub')) return <Users className={className} />;

  return <BookMarked className={className} />;
}
