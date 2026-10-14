import { ArrowDownToLine, ArrowUpFromLine, PackagePlus, Pencil, Trash2, type LucideIcon } from 'lucide-react'
import type { MovementType } from './hooks/useMovementHistory'

export const MOVEMENT_ICON: Record<MovementType, LucideIcon> = {
  add: PackagePlus,
  remove: Trash2,
  stock_in: ArrowDownToLine,
  stock_out: ArrowUpFromLine,
  update: Pencil,
}

export const MOVEMENT_TONE: Record<MovementType, string> = {
  add: 'badge--info',
  remove: 'badge--danger',
  stock_in: 'badge--success',
  stock_out: 'badge--warning',
  update: '',
}

export const MOVEMENT_TYPES: MovementType[] = ['stock_in', 'stock_out', 'add', 'update', 'remove']
