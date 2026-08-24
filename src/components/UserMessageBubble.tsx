import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface UserMessageBubbleProps {
  content: string;
}

export const UserMessageBubble = React.memo(({ content }: UserMessageBubbleProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isLongText, setIsLongText] = useState(false);

  // كشف تلقائي لمعرفة ما إذا كان النص طويلاً يحتاج طي وتوسيع
  useEffect(() => {
    if (content.length > 110 || content.split("\n").length > 3) {
      setIsLongText(true);
    } else if (textRef.current && textRef.current.scrollHeight > 95) {
      setIsLongText(true);
    }
  }, [content]);

  return (
    <div className="relative max-w-[85%] text-right bg-gradient-to-br from-[#2b1a10] to-[#3f281a] text-[#fff9f1] border border-[#2b1a10]/20 rounded-[28px] shadow-md transition-all duration-300 overflow-hidden">
      {/* حاوية النص مع تحديد الارتفاع الأقصى وتأثير التلاشي السفلي عند الطي */}
      <div 
        className={`p-4 transition-all duration-300 ease-in-out ${
          isLongText && !isExpanded ? "max-h-[105px] overflow-hidden relative" : "max-h-none"
        }`}
      >
        <p ref={textRef} className="font-sans text-[14px] leading-relaxed font-bold whitespace-pre-wrap break-words">
          {content}
        </p>

        {/* التلاشي السفلي التلقائي في حالة الطي */}
        {isLongText && !isExpanded && (
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#2b1a10] via-[#2b1a10]/85 to-transparent pointer-events-none rounded-b-[28px]" />
        )}
      </div>

      {/* زر السهم التفاعلي في الجانب الأيسر لفتح وطي البطاقة */}
      {isLongText && (
        <div className={`flex items-center justify-start ${!isExpanded ? "absolute bottom-2.5 left-2.5 z-10" : "px-4 pb-3 pt-0"}`}>
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 border border-white/25 flex items-center justify-center text-white cursor-pointer transition-all active:scale-90 shadow-md backdrop-blur-xs"
            title={isExpanded ? "طي النص" : "توسيع النص"}
          >
            {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
      )}
    </div>
  );
});
