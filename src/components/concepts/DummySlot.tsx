import "./DummySlot.css";

/**
 * Заглушка из шаблон.png — заменяется или дополняется концептами из concepts/.
 */
export function DummySlot({ visible }: { visible?: boolean }) {
  if (!visible) return null;
  return (
    <div className="dummy-slot" role="status">
      <p className="dummy-slot__text">
        Удали dummy-слот и добавь элементы из библиотеки composite-components или
        web :: core
      </p>
    </div>
  );
}