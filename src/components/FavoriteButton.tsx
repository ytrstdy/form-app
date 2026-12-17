import { BookmarkPlus } from 'lucide-react';
import { addFavorite, type FavoriteKind } from '../core/storage/db';
import { useToast } from './Toast';

export function FavoriteButton({
  kind,
  title,
  data,
  tags = [],
  disabled = false,
}: {
  kind: FavoriteKind;
  title: string;
  data: unknown;
  tags?: string[];
  disabled?: boolean;
}) {
  const { notify } = useToast();

  return (
    <button
      type="button"
      disabled={disabled}
      className="btn"
      onClick={async () => {
        await addFavorite({ kind, title, data, tags });
        notify('Salvo nos favoritos');
      }}
    >
      <BookmarkPlus size={14} /> Salvar
    </button>
  );
}
