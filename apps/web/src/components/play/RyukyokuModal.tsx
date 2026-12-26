type RyukyokuModalProps = {
  shanten: number;
  scoreDelta: number;
  pending: boolean;
  onConfirm: () => void;
};

export function RyukyokuModal(props: RyukyokuModalProps) {
  return (
    <dialog id="ryukyoku_modal" class="modal" open>
      <div class="modal-box bg-base-300 border border-accent text-base-content">
        <h3 class="font-bold text-2xl text-accent">流局</h3>
        <p class="mt-2">
          シャンテン: {props.shanten} / 獲得スコア: +{props.scoreDelta}
        </p>
        <div class="modal-action">
          <button
            class="btn btn-primary"
            type="button"
            disabled={props.pending}
            onClick={() => props.onConfirm()}
          >
            確認
          </button>
        </div>
      </div>
    </dialog>
  );
}
