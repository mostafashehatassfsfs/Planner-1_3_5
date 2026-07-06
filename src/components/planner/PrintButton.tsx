import { useState, useRef, useEffect } from 'react';
import { Printer, Download, FileText, FileCode, ChevronDown } from 'lucide-react';
import { DailyPlan } from '../../types';
import { getISOWeekNumber, formatDisplayDate } from '../../lib/date';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface PrintButtonProps {
  plan: DailyPlan | null;
  dateStr: string;
}

export default function PrintButton({ plan, dateStr }: PrintButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDirectPrint = () => {
    window.print();
    setIsOpen(false);
  };

  const getWeekNo = () => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return getISOWeekNumber(date);
  };

  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadHTML = () => {
    if (!plan) return;
    const displayDate = formatDisplayDate(dateStr);
    const weekNo = getWeekNo();
    
    // Generate beautiful self-contained printable sheet
    const mainTaskHtml = `
      <div class="task-section main-task">
        <div class="section-title">1 Big Mission</div>
        <div class="task-row">
          <div class="checkbox ${plan.mainTask.completed ? 'checked' : ''}">
            ${plan.mainTask.completed ? '✓' : ''}
          </div>
          <div class="task-text ${plan.mainTask.completed ? 'completed' : ''}">
            ${plan.mainTask.text || '<span class="empty">No task specified</span>'}
          </div>
        </div>
      </div>
    `;

    const importantTasksHtml = plan.importantTasks.map((t, idx) => `
      <div class="task-row">
        <div class="checkbox ${t.completed ? 'checked' : ''}">
          ${t.completed ? '✓' : ''}
        </div>
        <div class="task-number">${idx + 1}</div>
        <div class="task-text ${t.completed ? 'completed' : ''}">
          ${t.text || '<span class="empty">No milestone specified</span>'}
        </div>
      </div>
    `).join('');

    const smallTasksHtml = plan.smallTasks.map((t, idx) => `
      <div class="task-row">
        <div class="checkbox ${t.completed ? 'checked' : ''}">
          ${t.completed ? '✓' : ''}
        </div>
        <div class="task-number">${idx + 1}</div>
        <div class="task-text ${t.completed ? 'completed' : ''}">
          ${t.text || '<span class="empty">No task specified</span>'}
        </div>
      </div>
    `).join('');

    const notesHtml = plan.notes
      ? plan.notes.split('\n').map(line => `<p class="note-line">${line}</p>`).join('')
      : '<p class="note-line empty">No notes for today.</p>';

    const htmlContent = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>تخطيط 1-3-5 ليوم ${displayDate}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap');
    
    body {
      font-family: 'Cairo', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1a1a1a;
      background-color: #ffffff;
      margin: 0;
      padding: 40px;
      line-height: 1.6;
    }
    .container {
      max-width: 700px;
      margin: 0 auto;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 40px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    }
    header {
      border-bottom: 2px solid #1a1a1a;
      padding-bottom: 20px;
      margin-bottom: 30px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .logo-area {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .logo-icon {
      background: #1a1a1a;
      color: #ffffff;
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: Georgia, serif;
      font-weight: bold;
      font-size: 18px;
    }
    .logo-text {
      font-weight: 700;
      font-size: 16px;
      letter-spacing: -0.025em;
    }
    .date-title {
      font-size: 22px;
      font-weight: 800;
      margin: 10px 0 0 0;
    }
    .meta-badge {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #4a5568;
      background: #edf2f7;
      padding: 4px 10px;
      border-radius: 6px;
    }
    .task-section {
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 13px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #718096;
      border-bottom: 1px solid #edf2f7;
      padding-bottom: 8px;
      margin-bottom: 15px;
    }
    .task-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    .checkbox {
      width: 20px;
      height: 20px;
      border: 2px solid #cbd5e0;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 14px;
      color: #1a1a1a;
      flex-shrink: 0;
    }
    .checkbox.checked {
      border-color: #1a1a1a;
      background-color: #f7fafc;
    }
    .task-number {
      font-family: monospace;
      font-size: 12px;
      font-weight: bold;
      color: #a0aec0;
      width: 12px;
      text-align: center;
    }
    .task-text {
      font-size: 15px;
      font-weight: 500;
    }
    .task-text.completed {
      text-decoration: line-through;
      color: #718096;
    }
    .empty {
      color: #cbd5e0;
      font-style: italic;
    }
    .notes-section {
      margin-top: 40px;
    }
    .notes-box {
      border: 1px dashed #e2e8f0;
      border-radius: 8px;
      padding: 20px;
      background-color: #fcfcfc;
      min-height: 120px;
    }
    .note-line {
      margin: 0 0 8px 0;
      font-size: 14px;
      color: #4a5568;
      white-space: pre-wrap;
    }
    .note-line.empty {
      color: #cbd5e0;
      font-style: italic;
    }
    .print-banner {
      background-color: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 8px;
      padding: 12px 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      color: #166534;
    }
    .print-btn {
      background-color: #16a34a;
      color: white;
      border: none;
      padding: 6px 16px;
      border-radius: 6px;
      font-weight: bold;
      font-family: 'Cairo', sans-serif;
      cursor: pointer;
    }
    @media print {
      body {
        padding: 0;
      }
      .container {
        border: none;
        box-shadow: none;
        padding: 0;
        max-width: 100%;
      }
      .print-banner {
        display: none;
      }
      @page {
        size: A4;
        margin: 1.5cm;
      }
    }
  </style>
</head>
<body>
  <div class="print-banner">
    <span>💡 هذه الصفحة جاهزة ومحسنة للطباعة الفورية وحفظها كـ PDF.</span>
    <button class="print-btn" onclick="window.print()">طباعة / حفظ PDF</button>
  </div>

  <div class="container">
    <header>
      <div>
        <div class="logo-area">
          <div class="logo-icon">1</div>
          <div class="logo-text">مخطط اليوم 1-3-5</div>
        </div>
        <h1 class="date-title">${displayDate}</h1>
      </div>
      <div>
        <span class="meta-badge">الأسبوع ${weekNo}</span>
      </div>
    </header>

    ${mainTaskHtml}

    <div class="task-section">
      <div class="section-title">3 أهداف رئيسية مهمة</div>
      ${importantTasksHtml}
    </div>

    <div class="task-section">
      <div class="section-title">5 مهام ثانوية وإدارية</div>
      ${smallTasksHtml}
    </div>

    <div class="notes-section">
      <div class="section-title">مفكرة وملاحظات اليوم</div>
      <div class="notes-box">
        ${notesHtml}
      </div>
    </div>
  </div>

  <script>
    // Trigger print automatically when page loads
    window.onload = () => {
      setTimeout(() => {
        window.print();
      }, 400);
    };
  </script>
</body>
</html>`;

    downloadFile(htmlContent, `135_planner_${dateStr}.html`, 'text/html');
    setIsOpen(false);
  };

  const handleDownloadMarkdown = () => {
    if (!plan) return;
    const displayDate = formatDisplayDate(dateStr);
    const weekNo = getWeekNo();
    const mainTask = plan.mainTask;
    const importantTasks = plan.importantTasks;
    const smallTasks = plan.smallTasks;

    const markdownText = `# مخطط اليوم 1-3-5 (${displayDate})
الأسبوع: ${weekNo}

## 🌟 المهمة الكبرى الوحيدة (1)
- [${mainTask.completed ? 'x' : ' '}] ${mainTask.text || '(لم تُحدد بعد)'}

## 🎯 الأهداف الـ 3 المهمة
${importantTasks.map((t, i) => `${i + 1}. [${t.completed ? 'x' : ' '}] ${t.text || '(لم يُحدد بعد)'}`).join('\n')}

## ⚡ المهام الـ 5 الثانوية
${smallTasks.map((t, i) => `${i + 1}. [${t.completed ? 'x' : ' '}] ${t.text || '(لم تُحدد بعد)'}`).join('\n')}

## 📝 ملاحظات ومسودة اليوم
${plan.notes ? plan.notes : '(لا توجد ملاحظات)'}

---
تم الإنشاء بواسطة تطبيق مخطط 1-3-5 اليومي.
`;

    downloadFile(markdownText, `135_planner_${dateStr}.md`, 'text/markdown');
    setIsOpen(false);
  };

  const handleDownloadPDF = () => {
    if (!plan) return;
    const displayDate = formatDisplayDate(dateStr);
    const weekNo = getWeekNo();

    // Create a temporary container
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '700px'; // standard printable width to avoid stretching
    container.style.padding = '40px';
    container.style.backgroundColor = '#ffffff';
    container.style.direction = 'rtl';
    container.style.fontFamily = "'Cairo', sans-serif";

    // Build tasks HTML with elegant inline styles matching the theme
    const mainTaskHtml = `
      <div style="margin-bottom: 24px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; background-color: #fcfcfc;">
        <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #b45309; background-color: #fef3c7; border: 1px solid #fde68a; display: inline-block; padding: 2px 8px; border-radius: 4px; margin-bottom: 12px; font-family: 'Cairo', sans-serif;">1 المهمة الكبرى الوحيدة</div>
        <div style="display: flex; align-items: center; gap: 12px; font-family: 'Cairo', sans-serif;">
          <div style="width: 20px; height: 20px; border: 2px solid #cbd5e0; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; color: #1a1a1a; flex-shrink: 0; ${plan.mainTask.completed ? 'border-color: #1a1a1a; background-color: #f7fafc;' : ''}">
            ${plan.mainTask.completed ? '✓' : ''}
          </div>
          <div style="font-size: 16px; font-weight: 700; color: #1a1a1a; ${plan.mainTask.completed ? 'text-decoration: line-through; color: #718096;' : ''}">
            ${plan.mainTask.text || '<span style="color: #cbd5e0; font-style: italic;">لم تُحدد بعد</span>'}
          </div>
        </div>
      </div>
    `;

    const importantTasksHtml = plan.importantTasks.map((t, idx) => `
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-family: 'Cairo', sans-serif;">
        <div style="width: 20px; height: 20px; border: 2px solid #cbd5e0; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; color: #1a1a1a; flex-shrink: 0; ${t.completed ? 'border-color: #1a1a1a; background-color: #f7fafc;' : ''}">
          ${t.completed ? '✓' : ''}
        </div>
        <div style="font-family: monospace; font-size: 12px; font-weight: bold; color: #a0aec0; width: 12px; text-align: center;">${idx + 1}</div>
        <div style="font-size: 15px; font-weight: 600; color: #1a1a1a; ${t.completed ? 'text-decoration: line-through; color: #718096;' : ''}">
          ${t.text || '<span style="color: #cbd5e0; font-style: italic;">لم تُحدد بعد</span>'}
        </div>
      </div>
    `).join('');

    const smallTasksHtml = plan.smallTasks.map((t, idx) => `
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px; font-family: 'Cairo', sans-serif;">
        <div style="width: 20px; height: 20px; border: 2px solid #cbd5e0; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px; color: #1a1a1a; flex-shrink: 0; ${t.completed ? 'border-color: #1a1a1a; background-color: #f7fafc;' : ''}">
          ${t.completed ? '✓' : ''}
        </div>
        <div style="font-family: monospace; font-size: 12px; font-weight: bold; color: #a0aec0; width: 12px; text-align: center;">${idx + 1}</div>
        <div style="font-size: 14px; font-weight: 500; color: #1a1a1a; ${t.completed ? 'text-decoration: line-through; color: #718096;' : ''}">
          ${t.text || '<span style="color: #cbd5e0; font-style: italic;">لم تُحدد بعد</span>'}
        </div>
      </div>
    `).join('');

    const notesHtml = plan.notes
      ? plan.notes.split('\n').map(line => `<p style="margin: 0 0 8px 0; font-size: 14px; color: #4a5568; white-space: pre-wrap; font-family: 'Cairo', sans-serif;">${line}</p>`).join('')
      : '<p style="margin: 0; font-size: 14px; color: #cbd5e0; font-style: italic; font-family: \'Cairo\', sans-serif;">لا توجد ملاحظات.</p>';

    container.innerHTML = `
      <div style="border-bottom: 2px solid #1a1a1a; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; direction: rtl; font-family: 'Cairo', sans-serif;">
        <div>
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
            <div style="background: #1a1a1a; color: #ffffff; width: 32px; height: 32px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-family: Georgia, serif; font-weight: bold; font-size: 18px;">1</div>
            <div style="font-weight: 700; font-size: 16px; color: #1a1a1a;">مخطط اليوم 1-3-5</div>
          </div>
          <h1 style="font-size: 24px; font-weight: 800; margin: 0; color: #1a1a1a;">${displayDate}</h1>
        </div>
        <div>
          <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #4a5568; background: #edf2f7; padding: 4px 10px; border-radius: 6px;">الأسبوع ${weekNo}</span>
        </div>
      </div>

      ${mainTaskHtml}

      <div style="margin-bottom: 24px; font-family: 'Cairo', sans-serif;">
        <div style="font-size: 13px; font-weight: 800; text-transform: uppercase; color: #4338ca; background-color: #e0e7ff; border: 1px solid #c7d2fe; display: inline-block; padding: 2px 8px; border-radius: 4px; margin-bottom: 15px;">3 أهداف رئيسية مهمة</div>
        <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; background-color: #ffffff;">
          ${importantTasksHtml}
        </div>
      </div>

      <div style="margin-bottom: 24px; font-family: 'Cairo', sans-serif;">
        <div style="font-size: 13px; font-weight: 800; text-transform: uppercase; color: #047857; background-color: #d1fae5; border: 1px solid #a7f3d0; display: inline-block; padding: 2px 8px; border-radius: 4px; margin-bottom: 15px;">5 مهام ثانوية وإدارية</div>
        <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; background-color: #ffffff;">
          ${smallTasksHtml}
        </div>
      </div>

      <div style="font-family: 'Cairo', sans-serif;">
        <div style="font-size: 13px; font-weight: 800; text-transform: uppercase; color: #4b5563; background-color: #f3f4f6; border: 1px solid #e5e7eb; display: inline-block; padding: 2px 8px; border-radius: 4px; margin-bottom: 15px;">مفكرة وملاحظات اليوم</div>
        <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; background-color: #fcfcfc; min-height: 120px;">
          ${notesHtml}
        </div>
      </div>
    `;

    document.body.appendChild(container);

    const opt = {
      margin:       0.5,
      filename:     `135_planner_${dateStr}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt as any).from(container).save().then(() => {
      document.body.removeChild(container);
    }).catch((err: any) => {
      console.error('PDF export failed:', err);
      document.body.removeChild(container);
    });

    setIsOpen(false);
  };

  if (!plan) return null;

  return (
    <div className="relative inline-block text-left print:hidden" ref={dropdownRef}>
      <div className="flex items-center gap-1">
        {/* Main action button: print current view */}
        <button
          onClick={handleDirectPrint}
          className="h-10 px-4 flex items-center justify-center gap-2 rounded-l-lg border border-slate-200 bg-white text-slate-700 hover:text-slate-900 shadow-sm hover:bg-slate-50 transition-all duration-150 cursor-pointer focus:outline-none select-none border-r-0"
          aria-label="طباعة المخطط"
        >
          <Printer className="h-4 w-4 text-slate-500" />
          <span className="text-sm font-semibold">طباعة المخطط</span>
        </button>

        {/* Dropdown toggle button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="h-10 px-2 flex items-center justify-center rounded-r-lg border border-slate-200 bg-white text-slate-700 hover:text-slate-900 shadow-sm hover:bg-slate-50 transition-all duration-150 cursor-pointer focus:outline-none select-none"
          aria-label="تنزيل خيارات الطباعة"
        >
          <ChevronDown className="h-4 w-4 text-slate-500" />
        </button>
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white shadow-lg ring-1 ring-black/5 focus:outline-none z-50 overflow-hidden divide-y divide-slate-100">
          <div className="py-1">
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-2 w-full text-right px-4 py-3 text-xs text-slate-700 hover:bg-slate-50 font-semibold transition-colors border-b border-slate-100"
            >
              <Download className="h-4 w-4 text-rose-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-bold text-slate-800">تحميل كملف PDF مباشر</p>
                <p className="text-[10px] text-slate-400 font-normal">تصدير مخطط اليوم كملف PDF جاهز</p>
              </div>
            </button>
            <button
              onClick={handleDownloadHTML}
              className="flex items-center gap-2 w-full text-right px-4 py-3 text-xs text-slate-700 hover:bg-slate-50 font-semibold transition-colors"
            >
              <FileCode className="h-4 w-4 text-indigo-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-bold text-slate-800">تحميل صفحة طباعة HTML</p>
                <p className="text-[10px] text-slate-400 font-normal">صفحة مخصصة للطباعة الفورية وحفظ PDF</p>
              </div>
            </button>
            <button
              onClick={handleDownloadMarkdown}
              className="flex items-center gap-2 w-full text-right px-4 py-3 text-xs text-slate-700 hover:bg-slate-50 font-semibold transition-colors"
            >
              <FileText className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-bold text-slate-800">تحميل كملف نصي Markdown</p>
                <p className="text-[10px] text-slate-400 font-normal">ملف نصي متناسق ومنظم لنسخه وحفظه</p>
              </div>
            </button>
          </div>
          <div className="py-1">
            <button
              onClick={handleDirectPrint}
              className="flex items-center gap-2 w-full text-right px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 font-semibold transition-colors"
            >
              <Printer className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-slate-700 font-medium">طباعة الصفحة الحالية</p>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
