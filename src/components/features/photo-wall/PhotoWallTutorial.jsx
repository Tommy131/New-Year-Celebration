import React, { useState, useEffect } from 'react';
import { Modal } from '../../ui/common/Modal';
import { X, ChevronRight, ChevronLeft, Check } from 'lucide-react';

const TUTORIAL_STEPS = [
    {
        title: '📸 上传照片',
        description: '点击照片墙的空白处，即可打开上传面板。选择一张照片，填写时间和感想，然后发布到照片墙！如果画布已缩放，也可以点击标题旁的"上传照片"按钮。',
        icon: '📸',
        highlight: 'upload'
    },
    {
        title: '🔍 缩放画布',
        description: '使用Ctrl+滚轮（Mac用Cmd+滚轮）可以缩放画布，或点击右上角的放大/缩小按钮。移动端支持双指捏合缩放。缩放范围：50% - 200%。',
        icon: '🔍',
        highlight: 'zoom'
    },
    {
        title: '🖱️ 移动视图',
        description: '画布缩放后，拖动空白处可以移动整个视图，方便查看不同区域的照片。点击重置按钮可恢复到原始视图。',
        icon: '🖱️',
        highlight: 'pan'
    },
    {
        title: '📐 移动照片',
        description: '按住照片并拖动，可以将照片移动到任意位置。释放鼠标后，照片会停留在新位置。系统会自动避免照片重叠。',
        icon: '📐',
        highlight: 'drag'
    },
    {
        title: '🔄 旋转照片',
        description: '长按照片（约0.5秒），会弹出旋转调整窗口。使用左右旋转按钮调整照片角度，满意后点击确认。',
        icon: '🔄',
        highlight: 'rotate'
    },
    {
        title: '👁️ 查看详情',
        description: '点击照片可以查看大图和详细信息。在这里可以看到拍摄时间、感想，以及点赞和评论。',
        icon: '👁️',
        highlight: 'view'
    },
    {
        title: '⚙️ 更多操作',
        description: '鼠标悬停在照片上，会显示控制按钮。你可以放大缩小照片、固定位置、或删除照片。固定后的照片无法移动和缩放。',
        icon: '⚙️',
        highlight: 'controls'
    }
];

export default function PhotoWallTutorial({ onComplete }) {
    const [showWelcome, setShowWelcome] = useState(false);
    const [showTutorial, setShowTutorial] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [hasSeenTutorial, setHasSeenTutorial] = useState(false);

    useEffect(() => {
        // 检查用户是否已经看过教程
        const tutorialSeen = localStorage.getItem('photoWallTutorialSeen');
        if (!tutorialSeen) {
            // 延迟显示欢迎弹窗，让用户先看到照片墙
            setTimeout(() => {
                setShowWelcome(true);
            }, 1000);
        } else {
            setHasSeenTutorial(true);
        }
    }, []);

    const handleStartTutorial = () => {
        setShowWelcome(false);
        setShowTutorial(true);
        setCurrentStep(0);
    };

    const handleSkipTutorial = () => {
        localStorage.setItem('photoWallTutorialSeen', 'true');
        setShowWelcome(false);
        setHasSeenTutorial(true);
        if (onComplete) onComplete();
    };

    const handleNextStep = () => {
        if (currentStep < TUTORIAL_STEPS.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            handleCompleteTutorial();
        }
    };

    const handlePrevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleCompleteTutorial = () => {
        localStorage.setItem('photoWallTutorialSeen', 'true');
        setShowTutorial(false);
        setHasSeenTutorial(true);
        if (onComplete) onComplete();
    };

    const currentStepData = TUTORIAL_STEPS[currentStep];

    return (
        <>
            {/* 欢迎弹窗 */}
            {showWelcome && (
                <Modal
                    isOpen={showWelcome}
                    onClose={handleSkipTutorial}
                    title="欢迎来到跨年时光墙！"
                >
                    <div className="py-4">
                        <div className="text-center mb-6">
                            <div className="text-6xl mb-4">📸</div>
                            <p className="text-white/80 text-lg leading-relaxed">
                                这里是属于你的专属照片墙，
                                <br />
                                记录和分享跨年的美好瞬间。
                            </p>
                        </div>

                        <div className="bg-white/5 rounded-xl p-4 mb-6 border border-white/10">
                            <p className="text-white/70 text-sm text-center">
                                💡 第一次使用？我们为你准备了简单的使用指南
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleSkipTutorial}
                                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-medium transition-all"
                            >
                                跳过引导
                            </button>
                            <button
                                onClick={handleStartTutorial}
                                className="flex-1 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                            >
                                开始引导
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* 分步教程 */}
            {showTutorial && (
                <Modal
                    isOpen={showTutorial}
                    onClose={handleCompleteTutorial}
                    title={`使用指南 (${currentStep + 1}/${TUTORIAL_STEPS.length})`}
                >
                    <div className="py-4">
                        {/* 步骤指示器 */}
                        <div className="flex justify-center gap-2 mb-6">
                            {TUTORIAL_STEPS.map((_, index) => (
                                <div
                                    key={index}
                                    className={`h-2 rounded-full transition-all ${index === currentStep
                                            ? 'w-8 bg-gradient-to-r from-red-500 to-orange-500'
                                            : index < currentStep
                                                ? 'w-2 bg-green-500'
                                                : 'w-2 bg-white/20'
                                        }`}
                                />
                            ))}
                        </div>

                        {/* 当前步骤内容 */}
                        <div className="text-center mb-8">
                            <div className="text-7xl mb-4">{currentStepData.icon}</div>
                            <h3 className="text-2xl font-bold text-white mb-3">
                                {currentStepData.title}
                            </h3>
                            <p className="text-white/80 text-base leading-relaxed">
                                {currentStepData.description}
                            </p>
                        </div>

                        {/* 导航按钮 */}
                        <div className="flex gap-3">
                            {currentStep > 0 && (
                                <button
                                    onClick={handlePrevStep}
                                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-medium transition-all"
                                >
                                    <ChevronLeft size={20} />
                                    上一步
                                </button>
                            )}

                            <button
                                onClick={handleNextStep}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${currentStep === TUTORIAL_STEPS.length - 1
                                        ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                                        : 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600'
                                    } text-white`}
                            >
                                {currentStep === TUTORIAL_STEPS.length - 1 ? (
                                    <>
                                        <Check size={20} />
                                        完成引导
                                    </>
                                ) : (
                                    <>
                                        下一步
                                        <ChevronRight size={20} />
                                    </>
                                )}
                            </button>
                        </div>

                        {/* 跳过按钮 */}
                        {currentStep < TUTORIAL_STEPS.length - 1 && (
                            <button
                                onClick={handleCompleteTutorial}
                                className="w-full mt-3 text-white/50 hover:text-white/80 text-sm py-2 transition-colors"
                            >
                                跳过引导
                            </button>
                        )}
                    </div>
                </Modal>
            )}
        </>
    );
}
