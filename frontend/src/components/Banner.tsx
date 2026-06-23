import { useAppSelector, useAppDispatch } from '../app/hooks';
import { selectBanner, clearBanner } from '../features/ui/uiSlice';

export default function Banner() {
  const banner = useAppSelector(selectBanner);
  const dispatch = useAppDispatch();
  if (!banner) return null;

  const isError = banner.kind === 'error';
  return (
    <div
      onClick={isError ? () => dispatch(clearBanner()) : undefined}
      className={[
        'mb-4 rounded-[10px] px-4 py-3 text-sm',
        isError
          ? 'cursor-pointer border border-danger/40 bg-danger/10 text-danger'
          : 'border border-pos/35 bg-pos/10 text-pos',
      ].join(' ')}
    >
      {banner.message}
      {isError ? ' ✕' : ''}
    </div>
  );
}
