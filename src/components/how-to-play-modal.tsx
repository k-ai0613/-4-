'use client';

import { useUiStore } from '@/store/ui-store';

export function HowToPlayModal() {
  const { isHowToPlayModalOpen, closeHowToPlayModal } = useUiStore();

  if (!isHowToPlayModalOpen) {
    return null; // モーダルが開いていなければ何も表示しない
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={closeHowToPlayModal} // 背景クリックで閉じる
    >
      <div 
        className="bg-gradient-to-b from-gray-800 to-gray-900 text-white p-6 rounded-lg shadow-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto border border-gray-700"
        onClick={(e) => e.stopPropagation()} // モーダル内部のクリックは伝播させない
      >
        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
          <h2 className="text-2xl font-bold text-blue-300">遊び方</h2>
          <button 
            onClick={closeHowToPlayModal}
            className="text-gray-400 hover:text-white text-2xl"
            aria-label="閉じる"
          >
            &times; {/* バツ印 */}
          </button>
        </div>
        
        <div className="space-y-6 text-gray-300">
          <section>
            <h3 className="text-xl font-semibold mb-2 text-blue-200">1. ゲームの目的</h3>
            <p>
              自分の色の駒（黒または白）を縦・横・斜めのいずれかに4つ先に並べたプレイヤーの勝利です。
            </p>
            {/* 画像例：勝利画面 */}
            {/* 
            <div className="my-4 p-2 border border-gray-600 rounded bg-gray-700/50 flex justify-center">
              <Image
                src="/images/tutorial/win-condition.png" 
                alt="4つ並んだ勝利例"
                width={400} 
                height={200}
                className="rounded"
              />
            </div>
            */}
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-2 text-blue-200">2. 駒を置く</h3>
            <p>
              自分の番になったら、盤面の空いているマスをクリックして駒を置きます。クリックした場所にそのまま配置されます。
            </p>
            {/* 画像例：駒を置く */}
            {/* 
            <div className="my-4 p-2 border border-gray-600 rounded bg-gray-700/50 flex justify-center">
              <Image
                src="/images/tutorial/placing-disc.png" 
                alt="駒を置いている様子"
                width={400} 
                height={300}
                className="rounded"
              />
            </div>
            */}
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-2 text-blue-200">3. ブロックを回転させる</h3>
            <p>
              駒を置くと、その駒が含まれる2x2のブロック（盤面は4つのブロックに色分けされています）が自動的に時計回りに90度回転します。
              回転によって駒の位置が変わるため、戦略的に配置を考えましょう。
            </p>
            {/* 画像例：ブロック回転 */}
            {/* 
            <div className="my-4 p-2 border border-gray-600 rounded bg-gray-700/50 flex justify-center">
              <Image
                src="/images/tutorial/rotating-block.png" 
                alt="ブロックを回転させている様子"
                width={500} 
                height={350}
                className="rounded"
              />
            </div>
            */}
          </section>

          <section>
            <h3 className="text-xl font-semibold mb-2 text-blue-200">4. オンライン対戦</h3>
            <p>
              「オンライン対戦を作成」ボタンを押すと、専用のゲームIDが生成されます。
              そのID（またはURL）を友達に教え、友達がそのIDを使って参加すると対戦が始まります。
            </p>
          </section>
        </div>

        <div className="mt-6 text-right">
          <button 
            onClick={closeHowToPlayModal}
            className="py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-all duration-200"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
} 