// Data Storage
let currentUser = null;
let currentTaskId = null;
let currentSubmissionId = null;
let currentMode = 'test'; // 'test' or 'practice'

// Mode Selection
function selectMode(mode) {
    currentMode = mode;
    localStorage.setItem('currentMode', mode);
    
    // Update UI
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('selected'));
    document.querySelector(`.mode-${mode}`).classList.add('selected');
    
    // Show login buttons
    document.getElementById('login-buttons-container').style.display = 'flex';
    
    // Show/hide practice mode elements
    const practiceElements = document.querySelectorAll('.practice-mode-only');
    practiceElements.forEach(el => {
        el.style.display = mode === 'practice' ? 'block' : 'none';
    });
}

// Initialize mode from localStorage
function initializeMode() {
    const savedMode = localStorage.getItem('currentMode');
    if (savedMode) {
        currentMode = savedMode;
        selectMode(savedMode);
    }
}

// Scoring Criteria Management
function addCriterion() {
    const container = document.getElementById('scoring-criteria-container');
    const newCriterion = document.createElement('div');
    newCriterion.className = 'scoring-criterion';
    newCriterion.innerHTML = `
        <input type="text" class="criterion-name" placeholder="评分项 / Criterion Name" value="">
        <input type="number" class="criterion-score" placeholder="分值 / Score" value="5" min="1" max="20">
        <button type="button" class="btn btn-small btn-danger" onclick="removeCriterion(this)">删除</button>
    `;
    container.appendChild(newCriterion);
    updateCriteriaTotal();
}

function removeCriterion(button) {
    button.parentElement.remove();
    updateCriteriaTotal();
}

function updateCriteriaTotal() {
    const criteria = document.querySelectorAll('.scoring-criterion');
    let total = 0;
    criteria.forEach(el => {
        const score = parseFloat(el.querySelector('.criterion-score').value) || 0;
        total += score;
    });
    
    const totalDisplay = document.getElementById('criteria-total');
    totalDisplay.textContent = `总分 / Total: ${total}`;
    totalDisplay.className = Math.abs(total - 20) < 0.01 ? '' : 'error';
}

// Photo Upload Handler
let uploadedPhotoData = null;

function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        alert('请上传图片文件 / Please upload an image file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        uploadedPhotoData = e.target.result;
        const preview = document.getElementById('photo-preview');
        preview.innerHTML = `<img src="${uploadedPhotoData}" alt="Handwriting Photo">`;
    };
    reader.readAsDataURL(file);
}

// Initialize with sample data
function initializeData() {
    if (!localStorage.getItem('tasks')) {
        const sampleTasks = [
            {
                id: 'task-1',
                title: '绿色北京社团活动建议',
                prompt: '假设你是红星中学高三学生李华。你的英国好友Jim正在策划一次以"绿色北京"为主题的社团活动，他发来邮件询问你的建议。请你用英文给他回复，内容包括：\n1．活动形式；\n2．活动内容。',
                wordMin: 100,
                wordMax: 150,
                createdAt: new Date().toISOString(),
                analysis: null
            }
        ];
        localStorage.setItem('tasks', JSON.stringify(sampleTasks));
    }

    if (!localStorage.getItem('examples')) {
        const sampleExamples = [
            {
                id: 'example-1',
                title: '优秀范文 (17-19分)',
                scoreBand: '17-19',
                content: `Dear Jim,
I'm delighted to hear about your "Green Beijing" initiative and would love to offer some carefully considered suggestions.
As for the form, a "Learning Trip" would be an ideal choice, combining outdoor experience with environmental learning. Immersed in nature, members can better appreciate green living and feel inspired to protect the environment. 
As for the content, a visit to the Beijing Olympic Forest Park would be highly rewarding. As the most successful representative of "Green Administration" in Beijing, the park offers vivid examples of sustainable development. Guided around it, you could learn how it purifies polluted water, reduces human impact, and protects wildlife. To make the experience more engaging, you might record short videos or interviews, sharing what you have learned with others and encouraging more people to embrace a greener lifestyle.
Hope the above suggestions will contribute to a meaningful and successful event.`,
                commentary: '这篇作文语言丰富，使用了高级词汇和复杂句式（如分词短语、条件句），内容具体且有深度，结构清晰，逻辑流畅。',
                createdAt: new Date().toISOString()
            },
            {
                id: 'example-2',
                title: '良好范文 (13-15分)',
                scoreBand: '13-15',
                content: `Dear Jim,
I'm glad to hear about your club activity. I think it is a good idea and I want to give you some advice.
For the activity, I think we can do many things. We can walk around the streets and parks in Beijing, and we can also visit the Olympic Forest Park because it is a good example of green development. There we can see how the park saves water and protects plants. We can also pick up litter along the way and put it into different bins, which is good for the environment. Besides, taking photos and making a short video is also a good idea, and we can share them with other students. Oh, and we can also learn about clean energy there. The activity can be in the form of a "Green Walk," I think. It is easy to organize and everyone can take part in it.
I hope these ideas are helpful. I'm sure your activity will be a great success.
Yours,
Li Hua`,
                commentary: '这篇作文覆盖了所有要点，语言基本正确，但句式较为简单，组织结构有待改进（活动形式放在最后提及）。',
                createdAt: new Date().toISOString()
            },
            {
                id: 'example-3',
                title: '及格范文 (9-11分)',
                scoreBand: '9-11',
                content: `I'm glad to hear about your club activity. I want to give you some advice.
I think "Green Beijing" is a very good topic. Beijing is a beautiful city with a long history. There are many places to visit, such as the Great Wall, the Forbidden City, and the Summer Palace. I went to the Great Wall last year with my parents. We took many photos and ate Beijing duck. It was very delicious. You should go there too if you have time.
For your activity, I think we can do many things. We can visit the Olympic Forest Park because it is a good example of green development. We can also pick up litter. Oh, and taking photos is also good. And we can make a video. By the way, the activity can be a "Green Walk." It is easy to organize. And everyone can take part in it.
I hope these ideas are helpful. I'm sure your activity will be a great success.
Yours,
Li Hua`,
                commentary: '这篇作文包含了一些与任务无关的内容（如长城游览、北京烤鸭），偏离主题，虽然语言基本正确但内容相关性较差。',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('examples', JSON.stringify(sampleExamples));
    }

    if (!localStorage.getItem('submissions')) {
        localStorage.setItem('submissions', JSON.stringify([]));
    }

    if (!localStorage.getItem('materials')) {
        const sampleMaterials = [
            {
                id: 'mat-1',
                theme: '环保/Environmental Protection',
                title: 'Olympic Forest Park',
                content: 'Beijing Olympic Forest Park - the most successful representative of "Green Administration" in Beijing, offering vivid examples of sustainable development.',
                keywords: ['sustainable development', 'green administration', 'wildlife protection', 'water purification'],
                createdAt: new Date().toISOString()
            },
            {
                id: 'mat-2',
                theme: '环保/Environmental Protection',
                title: 'Green Living Expressions',
                content: 'Immersed in nature, members can better appreciate green living and feel inspired to protect the environment.',
                keywords: ['green living', 'environmental awareness', 'sustainability'],
                createdAt: new Date().toISOString()
            },
            {
                id: 'mat-3',
                theme: '文化交流/Cultural Exchange',
                title: 'Traditional Culture Activities',
                content: 'Organize a Chinese culture festival where international students can experience calligraphy, paper-cutting, and traditional music.',
                keywords: ['cultural heritage', 'traditional arts', 'cross-cultural communication'],
                createdAt: new Date().toISOString()
            },
            {
                id: 'mat-4',
                theme: '志愿服务/Volunteer Service',
                title: 'Community Service Ideas',
                content: 'Visit local nursing homes to teach seniors how to use smartphones, bridging the digital divide.',
                keywords: ['community service', 'digital literacy', 'intergenerational connection'],
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('materials', JSON.stringify(sampleMaterials));
    }

    // Merge in curated high-quality materials for existing users (by id, no duplicates).
    const curatedMaterials = [
        {
            id: 'mat-c1',
            theme: '文化交流/Cultural Exchange',
            title: '介绍传统文化的高分句式',
            content: 'Paper-cutting, which dates back more than 1,500 years, is not merely a folk craft but a window into the Chinese way of life. What fascinates foreign visitors most is that a single sheet of red paper can be turned into vivid flowers, animals and symbols of good fortune within minutes. By trying it themselves, they gain a deeper understanding of our culture than any lecture could offer.',
            keywords: ['date back', 'not merely... but...', 'a window into', 'what fascinates... is that', 'gain a deeper understanding of'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c2',
            theme: '环保/Environmental Protection',
            title: '绿色生活倡议表达',
            content: 'Small changes in our daily routine can add up to a big difference for the planet. Instead of taking a taxi for a short trip, we could cycle or walk, which not only cuts carbon emissions but also keeps us fit. Only when everyone takes green living seriously can we turn Beijing into a cleaner and more livable city.',
            keywords: ['add up to', 'cut carbon emissions', 'not only... but also...', 'Only when... can we...', 'livable'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c3',
            theme: '志愿服务/Volunteer Service',
            title: '志愿活动意义与收获',
            content: 'Volunteering at the community library taught me that giving is its own reward. Seeing the children\'s eyes light up as I read stories to them, I felt a warmth that no prize could match. Not only did I help others, but I also developed patience and a stronger sense of responsibility.',
            keywords: ['giving is its own reward', 'eyes light up', 'a sense of responsibility', 'Not only did I... but I also...'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c4',
            theme: '科技/Technology',
            title: '科技改变生活（辩证观点）',
            content: 'There is no denying that smartphones have made our lives more convenient, allowing us to study, shop and stay connected anytime, anywhere. However, we should use them wisely rather than be controlled by them. Only by striking a balance between the online and offline worlds can technology truly serve our growth.',
            keywords: ['There is no denying that', 'rather than', 'strike a balance', 'Only by... can...'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c5',
            theme: '传统文化/Traditional Culture',
            title: '邀请体验京剧/书法',
            content: 'Knowing that you are keen on Chinese opera, I am writing to invite you to a Beijing Opera performance to be held in our school hall next Friday. A professional artist will first give a brief introduction to the history and facial makeup of Beijing Opera, after which we will enjoy the classic piece "The Drunken Beauty". I am convinced that you will be impressed by its unique charm.',
            keywords: ['Knowing that you are keen on...', 'facial makeup', 'after which', 'I am convinced that', 'unique charm'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c6',
            theme: '阅读/Reading',
            title: '阅读的价值与读书活动',
            content: 'Reading is to the mind what exercise is to the body. A good book not only broadens our horizons but also offers comfort when we feel lost. Our reading club provides a platform where members can exchange ideas and recommend books to each other, turning reading from a lonely habit into a shared joy.',
            keywords: ['Reading is to the mind what exercise is to the body', 'broaden our horizons', 'provide a platform where', 'turn... into...'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c7',
            theme: '劳动教育/Labor Education',
            title: '劳动实践的意义',
            content: 'Last weekend our class took part in a farming activity on the outskirts of Beijing. Tired as we were after planting vegetables under the sun, we all felt a strong sense of achievement. The experience made us truly understand that food does not come easily and taught us to respect the value of hard work.',
            keywords: ['Tired as we were', 'a sense of achievement', 'on the outskirts of', 'respect the value of hard work'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c8',
            theme: '健康生活/Healthy Living',
            title: '运动与身心健康',
            content: 'As the saying goes, "The first wealth is health." Regular exercise, whether it is jogging in the morning or playing basketball with friends, refreshes both the body and the mind. The more active we are, the more energy we have for our studies, so let us make exercise part of our daily life.',
            keywords: ['As the saying goes', 'refreshes both the body and the mind', 'The more... the more...', 'make... part of our daily life'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c9',
            theme: '建议信/Letter of Advice',
            title: '建议信实用框架句',
            content: 'I am sorry to hear that you are having trouble adapting to the new environment. Here are a few suggestions that might help. To begin with, it would be a good idea to join a school club, where you can make friends with similar interests. In addition, why not talk to your teachers when you feel stressed? They are always ready to help. I hope you will find these suggestions practical and I am looking forward to your good news.',
            keywords: ['adapt to', 'To begin with', 'it would be a good idea to', 'why not', 'find... practical'],
            createdAt: new Date().toISOString()
        },
        {
            id: 'mat-c10',
            theme: '申请信/Letter of Application',
            title: '申请信高分表达',
            content: 'Learning that volunteers are needed for the upcoming international exhibition, I am writing to apply for the position. Having served as a guide in our school museum for two years, I am confident in my ability to communicate with visitors in fluent English. I would appreciate it if you could take my application into consideration, and I am available for an interview at your convenience.',
            keywords: ['Learning that...', 'apply for the position', 'Having served as', 'take... into consideration', 'at your convenience'],
            createdAt: new Date().toISOString()
        }
    ];
    const existingMaterials = JSON.parse(localStorage.getItem('materials') || '[]');
    const existingIds = new Set(existingMaterials.map(m => m.id));
    const toAdd = curatedMaterials.filter(m => !existingIds.has(m.id));
    if (toAdd.length) {
        localStorage.setItem('materials', JSON.stringify(existingMaterials.concat(toAdd)));
    }
}

// Login/Logout
function login(role) {
    if (role === 'student') {
        const nameInput = document.getElementById('student-name-input');
        const studentName = nameInput ? nameInput.value.trim() : '';
        if (!studentName) {
            alert('请输入你的名字 / Please enter your name');
            return;
        }
        currentUser = { role: role, name: studentName };
    } else {
        currentUser = { role: role, name: '王老师' };
    }
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showScreen(role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
    
    // Add mode indicator to navbar
    const navbar = document.querySelector(`#${role}-dashboard .navbar`);
    const existingIndicator = navbar.querySelector('.practice-mode-indicator');
    if (existingIndicator) existingIndicator.remove();
    
    if (currentMode === 'practice') {
        const indicator = document.createElement('div');
        indicator.className = 'practice-mode-indicator';
        indicator.textContent = '练习模式 / Practice Mode';
        navbar.insertBefore(indicator, navbar.firstChild);
    }
    
    if (role === 'teacher') {
        loadTeacherDashboard();
    } else {
        loadStudentDashboard();
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showScreen('login-screen');
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// Tab Navigation
function showTeacherTab(tabName) {
    document.querySelectorAll('#teacher-dashboard .tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('#teacher-dashboard .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

function showStudentTab(tabName) {
    document.querySelectorAll('#student-dashboard .tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('#student-dashboard .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// Teacher Dashboard
function loadTeacherDashboard() {
    renderTasksList();
    renderSubmissionsList();
    renderExamplesList();
    renderMaterialsList();
    const aiInput = document.getElementById('ai-endpoint');
    if (aiInput) aiInput.value = getAIEndpoint();
    updateAIStatus();
}

function renderTasksList() {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const container = document.getElementById('tasks-list');
    
    if (tasks.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"></div><h3>暂无任务</h3><p>创建第一个写作任务开始使用</p></div>';
        return;
    }

    container.innerHTML = tasks.map(task => `
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">${escapeHtml(task.title)}</div>
                    <div class="card-meta">
                        <span>字数: ${task.wordMin}-${task.wordMax}词</span>
                        ${task.analysis ? '<span class="badge badge-excellent">已分析</span>' : ''}
                    </div>
                </div>
            </div>
            <div class="card-content">${escapeHtml(task.prompt).substring(0, 100)}...</div>
            <div class="card-actions">
                ${task.analysis ? `<button onclick="viewTaskAnalysis('${task.id}')" class="btn btn-secondary btn-small">查看分析</button>` : ''}
                <button onclick="deleteTask('${task.id}')" class="btn btn-danger btn-small">删除</button>
            </div>
        </div>
    `).join('');
}

function renderSubmissionsList() {
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const container = document.getElementById('submissions-list');

    if (submissions.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📄</div><h3>暂无提交</h3><p>学生提交作文后将显示在这里</p></div>';
        return;
    }

    const attemptCounts = {};
    submissions.filter(s => s.status !== 'draft').forEach(sub => {
        const key = sub.taskId + '_' + sub.studentName;
        attemptCounts[key] = (attemptCounts[key] || 0) + 1;
    });

    const attemptTracker = {};
    submissions.forEach(sub => {
        const key = sub.taskId + '_' + sub.studentName;
        if (!attemptTracker[key]) attemptTracker[key] = 0;
        attemptTracker[key]++;
        sub._attemptNumber = attemptTracker[key];
        sub._totalAttempts = attemptCounts[key] || 1;
    });

    container.innerHTML = submissions.map(sub => {
        const task = getTaskById(sub.taskId);
        const statusClass = sub.status === 'published' ? 'status-published' :
                          sub.status === 'ai-scored' ? 'status-reviewed' :
                          sub.status === 'reviewed' ? 'status-reviewed' : 'status-pending';
        const statusText = sub.status === 'published' ? '教师已发布' :
                          sub.status === 'ai-scored' ? 'AI已评分' :
                          sub.status === 'reviewed' ? '已评阅' : '待评阅';

        return `
            <div class="submission-card">
                <div class="submission-info">
                    <h3>${task ? escapeHtml(task.title) : '未知任务'} ${sub._totalAttempts > 1 ? `<span style="color: var(--text-secondary); font-size: 0.875rem;">(第 ${sub._attemptNumber}/${sub._totalAttempts} 次)</span>` : ''}</h3>
                    <div class="submission-meta">
                        <span>学生: ${escapeHtml(sub.studentName)}</span>
                        <span>提交时间: ${new Date(sub.submittedAt).toLocaleString('zh-CN')}</span>
                        <span>字数: ${sub.wordCount}</span>
                    </div>
                    <div class="submission-preview">${escapeHtml(sub.content.substring(0, 100))}...</div>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                <div class="submission-score">
                    ${sub.scores ? `
                        <div class="score-badge">${sub.scores.total}</div>
                        <div class="score-label-small">/ 20分</div>
                    ` : `
                        <div class="score-badge">--</div>
                        <div class="score-label-small">待评分</div>
                    `}
                    <button onclick="reviewSubmission('${sub.id}')" class="btn btn-primary btn-small" style="margin-top: 0.5rem;">
                        ${sub.scores ? '查看/调整' : '评阅'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderExamplesList() {
    const examples = JSON.parse(localStorage.getItem('examples') || '[]');
    const container = document.getElementById('examples-list');
    
    if (examples.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📚</div><h3>暂无范文</h3><p>添加范文帮助学生学</p></div>';
        return;
    }

    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const taskTitle = (id) => { const t = tasks.find(t => t.id === id); return t ? t.title : '未关联任务'; };
    const badgeFor = (band) => band === '17-20' || band === '17-19' ? 'badge-excellent' :
                               band === '13-16' || band === '13-15' ? 'badge-good' :
                               band === '9-12' || band === '9-11' ? 'badge-pass' : 'badge-pass';

    container.innerHTML = examples.map(ex => {
        return `
            <div class="card">
                <div class="card-header">
                    <div class="card-title">${escapeHtml(ex.title)}</div>
                    <span class="badge ${badgeFor(ex.scoreBand)}">${ex.scoreBand}分 · ${ex.totalScore}/20</span>
                </div>
                <div class="card-meta"><span>📌 ${escapeHtml(taskTitle(ex.taskId))}</span></div>
                <div class="card-content">${escapeHtml(ex.content.substring(0, 150))}...</div>
                <div class="card-actions">
                    <button onclick="viewExample('${ex.id}')" class="btn btn-secondary btn-small">查看</button>
                    <button onclick="deleteExample('${ex.id}')" class="btn btn-danger btn-small">删除</button>
                </div>
            </div>
        `;
    }).join('');
}

// Task Management
document.getElementById('task-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const task = {
        id: 'task-' + Date.now(),
        title: document.getElementById('task-title').value,
        prompt: document.getElementById('task-prompt').value,
        wordMin: parseInt(document.getElementById('word-min').value),
        wordMax: parseInt(document.getElementById('word-max').value),
        createdAt: new Date().toISOString(),
        analysis: analyzeTask(document.getElementById('task-prompt').value),
        mode: currentMode
    };
    
    // Add custom scoring criteria for practice mode
    if (currentMode === 'practice') {
        const criteria = [];
        const criterionElements = document.querySelectorAll('.scoring-criterion');
        let totalScore = 0;
        
        criterionElements.forEach(el => {
            const name = el.querySelector('.criterion-name').value.trim();
            const score = parseFloat(el.querySelector('.criterion-score').value);
            if (name && score > 0) {
                criteria.push({ name, score });
                totalScore += score;
            }
        });
        
        if (Math.abs(totalScore - 20) > 0.01) {
            alert(`评分标准总分必须为20分，当前为${totalScore}分 / Total score must be 20, currently ${totalScore}`);
            return;
        }
        
        task.scoringCriteria = criteria;
    }

    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));

    this.reset();
    document.getElementById('word-min').value = '100';
    document.getElementById('word-max').value = '150';
    
    renderTasksList();
    alert('任务创建成功！已自动生成任务分析。');
});

// Task Analysis - Brainstorm and Mindmap
function analyzeTask(prompt) {
    const mainPoints = extractMainPoints(prompt);
    const theme = detectTheme(prompt);
    const relatedMaterials = findRelatedMaterials(theme);
    
    // Brainstorm appropriate content based on theme
    const brainstorm = generateBrainstorm(theme, mainPoints);
    
    // Create mindmap structure
    const mindmap = {
        centralTopic: mainPoints.join(' + '),
        branches: brainstorm.map(item => ({
            topic: item.category,
            ideas: item.suggestions,
            usefulExpressions: item.expressions
        }))
    };
    
    return {
        mainPoints: mainPoints,
        theme: theme,
        brainstorm: brainstorm,
        mindmap: mindmap,
        relatedMaterials: relatedMaterials,
        scoringGuidance: generateScoringGuidance(theme)
    };
}

function detectTheme(prompt) {
    const themes = {
        '环保': ['green', 'environment', 'eco', 'sustainable', 'pollution', 'protect', '环保', '绿色', '环境', '生态', '污染'],
        '文化交流': ['culture', 'traditional', 'festival', 'heritage', 'custom', '文化', '传统', '节日', '遗产'],
        '志愿服务': ['volunteer', 'community', 'help', 'service', 'charity', '志愿', '社区', '服务', '慈善'],
        '校园生活': ['school', 'campus', 'study', 'class', 'exam', '学校', '校园', '学习', '课堂', '考试'],
        '科技': ['technology', 'digital', 'internet', 'AI', 'innovation', '科技', '数字', '互联网', '创新'],
        '健康': ['health', 'exercise', 'sport', 'fitness', 'diet', '健康', '运动', '锻炼', '饮食']
    };

    const promptLower = prompt.toLowerCase();
    for (let [theme, keywords] of Object.entries(themes)) {
        if (keywords.some(k => promptLower.includes(k))) {
            return theme;
        }
    }
    return '通用';
}

function generateBrainstorm(theme, mainPoints) {
    const brainstormDB = {
        '环保': [
            {
                category: '活动形式 Activity Forms',
                suggestions: ['Learning Trip', 'Green Walk', 'Eco-workshop', 'Tree Planting', 'Recycling Campaign'],
                expressions: ['immersed in nature', 'environmental awareness', 'sustainable development', 'carbon footprint']
            },
            {
                category: '活动内容 Activity Content',
                suggestions: ['Visit Olympic Forest Park', 'Learn about water purification', 'Wildlife protection', 'Clean energy exhibition'],
                expressions: ['green administration', 'reduce human impact', 'protect wildlife', 'embrace greener lifestyle']
            },
            {
                category: '预期效果 Expected Outcomes',
                suggestions: ['Raise environmental awareness', 'Inspire action', 'Share knowledge', 'Build community'],
                expressions: ['meaningful and successful', 'contribute to', 'make a difference', 'positive impact']
            }
        ],
        '文化交流': [
            {
                category: '活动形式 Activity Forms',
                suggestions: ['Cultural Festival', 'Exchange Program', 'Workshop', 'Performance', 'Exhibition'],
                expressions: ['cultural heritage', 'cross-cultural communication', 'traditional arts', 'mutual understanding']
            },
            {
                category: '活动内容 Activity Content',
                suggestions: ['Calligraphy experience', 'Paper-cutting', 'Traditional music', 'Tea ceremony', 'Martial arts'],
                expressions: ['time-honored tradition', 'artistic expression', 'cultural identity', 'preserve heritage']
            }
        ],
        '志愿服务': [
            {
                category: '活动形式 Activity Forms',
                suggestions: ['Community Visit', 'Teaching Program', 'Fundraising', 'Awareness Campaign'],
                expressions: ['give back to community', 'make a contribution', 'volunteer spirit', 'social responsibility']
            },
            {
                category: '活动内容 Activity Content',
                suggestions: ['Teach digital skills to seniors', 'Clean public spaces', 'Help disabled children', 'Organize charity sale'],
                expressions: ['bridge the gap', 'bring warmth', 'positive energy', 'collective effort']
            }
        ]
    };
    
    return brainstormDB[theme] || brainstormDB['环保'];
}

function findRelatedMaterials(theme) {
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    return materials.filter(m => m.theme.includes(theme) || theme === '通用');
}

function generateScoringGuidance(theme) {
    return {
        highScoreCriteria: '18+分要求：内容极具深度和创意，语言地道且句式多样，结构完美',
        themeSpecificNotes: `${theme}主题应关注专业词汇使用和话题相关性`,
        commonMistakes: ['偏离主题', '内容空洞', '句式单一', '逻辑不清']
    };
}

function deleteTask(taskId) {
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const relatedCount = submissions.filter(s => s.taskId === taskId).length;
    const msg = relatedCount > 0
        ? `确定要删除这个任务吗？该任务的 ${relatedCount} 条学生提交记录也会一并删除。`
        : '确定要删除这个任务吗？';
    if (!confirm(msg)) return;

    let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    tasks = tasks.filter(t => t.id !== taskId);
    localStorage.setItem('tasks', JSON.stringify(tasks));

    const remaining = submissions.filter(s => s.taskId !== taskId);
    localStorage.setItem('submissions', JSON.stringify(remaining));

    renderTasksList();
    renderSubmissionsList();
}

// Student Dashboard
function loadStudentDashboard() {
    renderAssignmentsList();
    renderHistoryList();
    renderExamplesListStudent();
}

function renderAssignmentsList() {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const container = document.getElementById('assignments-list');

    if (tasks.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📝</div><h3>暂无可用任务</h3><p>教师尚未创建写作任务</p></div>';
        return;
    }

    container.innerHTML = tasks.map(task => {
        const taskSubmissions = submissions.filter(s =>
            s.taskId === task.id && s.studentName === currentUser.name && s.status !== 'draft'
        );
        const attemptCount = taskSubmissions.length;
        const latestSubmission = taskSubmissions.sort((a, b) =>
            new Date(b.submittedAt) - new Date(a.submittedAt)
        )[0];
        const hasResults = latestSubmission && (latestSubmission.status === 'published' || latestSubmission.status === 'ai-scored');

        let actionButtons = `<button onclick="openWritingEditor('${task.id}')" class="btn btn-primary btn-small">${attemptCount > 0 ? '重新写作 / Resubmit' : '开始写作 / Start Writing'}</button>`;
        if (hasResults) {
            actionButtons = `<button onclick="viewSubmission('${latestSubmission.id}')" class="btn btn-secondary btn-small">查看结果 / View Results</button>` + actionButtons;
        }

        return `
            <div class="card">
                <div class="card-header">
                    <div class="card-title">${escapeHtml(task.title)}</div>
                    ${attemptCount > 0 ? `<span class="badge badge-good">已提交 ${attemptCount} 次</span>` : ''}
                </div>
                <div class="card-meta">
                    <span>字数要求: ${task.wordMin}-${task.wordMax}词</span>
                </div>
                <div class="card-content">${escapeHtml(task.prompt)}</div>
                <div class="card-actions">
                    ${actionButtons}
                </div>
            </div>
        `;
    }).join('');
}

function renderHistoryList() {
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]')
        .filter(s => s.studentName === currentUser.name)
        .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    const container = document.getElementById('history-list');

    if (submissions.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📄</div><h3>暂无提交记录</h3><p>开始写作任务吧</p></div>';
        return;
    }

    const attemptCounts = {};
    submissions.forEach(sub => {
        const key = sub.taskId;
        attemptCounts[key] = (attemptCounts[key] || 0) + 1;
    });

    const attemptTracker = {};
    submissions.forEach(sub => {
        if (!attemptTracker[sub.taskId]) attemptTracker[sub.taskId] = 0;
        attemptTracker[sub.taskId]++;
        sub._attemptNumber = attemptTracker[sub.taskId];
        sub._totalAttempts = attemptCounts[sub.taskId];
    });

    container.innerHTML = submissions.map(sub => {
        const task = getTaskById(sub.taskId);
        const statusClass = sub.status === 'published' ? 'status-published' :
                          sub.status === 'ai-scored' ? 'status-reviewed' :
                          sub.status === 'reviewed' ? 'status-reviewed' : 'status-pending';
        const statusText = sub.status === 'published' ? '教师已评阅' :
                          sub.status === 'ai-scored' ? 'AI已评分' :
                          sub.status === 'reviewed' ? '已评阅' : '待评阅';

        return `
            <div class="submission-card">
                <div class="submission-info">
                    <h3>${task ? escapeHtml(task.title) : '未知任务'} <span style="color: var(--text-secondary); font-size: 0.875rem;">(第 ${sub._attemptNumber}/${sub._totalAttempts} 次)</span></h3>
                    <div class="submission-meta">
                        <span>提交时间: ${new Date(sub.submittedAt).toLocaleString('zh-CN')}</span>
                        <span>字数: ${sub.wordCount}</span>
                    </div>
                    <div class="submission-preview">${escapeHtml(sub.content.substring(0, 100))}...</div>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </div>
                <div class="submission-score">
                    ${sub.scores ? `
                        <div class="score-badge">${sub.scores.total}</div>
                        <div class="score-label-small">/ 20分</div>
                    ` : `
                        <div class="score-badge">--</div>
                        <div class="score-label-small">待评分</div>
                    `}
                    ${sub.scores ?
                        `<button onclick="viewSubmission('${sub.id}')" class="btn btn-primary btn-small" style="margin-top: 0.5rem;">查看详情</button>` : ''
                    }
                </div>
            </div>
        `;
    }).join('');
}

function renderExamplesListStudent() {
    const examples = JSON.parse(localStorage.getItem('examples') || '[]');
    const container = document.getElementById('examples-list-student');
    
    if (examples.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">📚</div><h3>暂无范文</h3><p>范文将帮助学生学习写作技巧</p></div>';
        return;
    }

    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const taskTitle = (id) => { const t = tasks.find(t => t.id === id); return t ? t.title : '未关联任务'; };
    const badgeFor = (band) => band === '17-20' || band === '17-19' ? 'badge-excellent' :
                               band === '13-16' || band === '13-15' ? 'badge-good' : 'badge-pass';

    container.innerHTML = examples.map(ex => {
        return `
            <div class="card">
                <div class="card-header">
                    <div class="card-title">${escapeHtml(ex.title)}</div>
                    <span class="badge ${badgeFor(ex.scoreBand)}">${ex.scoreBand}分 · ${ex.totalScore}/20</span>
                </div>
                <div class="card-meta"><span>📌 ${escapeHtml(taskTitle(ex.taskId))}</span></div>
                <div class="card-content">${escapeHtml(ex.content.substring(0, 150))}...</div>
                <div class="card-actions">
                    <button onclick="viewExample('${ex.id}')" class="btn btn-secondary btn-small">查看范文</button>
                </div>
            </div>
        `;
    }).join('');
}

// Writing Editor
function openWritingEditor(taskId) {
    currentTaskId = taskId;
    const task = getTaskById(taskId);
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const previousAttempts = submissions.filter(s =>
        s.taskId === taskId && s.studentName === currentUser.name && s.status !== 'draft'
    );

    let attemptInfo = '';
    if (previousAttempts.length > 0) {
        const latestAttempt = previousAttempts.sort((a, b) =>
            new Date(b.submittedAt) - new Date(a.submittedAt)
        )[0];
        attemptInfo = `<p style="margin-top: 0.5rem; padding: 0.75rem; background: #fef3c7; border-radius: 0.5rem; border-left: 3px solid var(--warning-color);">
            <strong>第 ${previousAttempts.length + 1} 次提交</strong> | 上次得分: ${latestAttempt.scores ? latestAttempt.scores.total + '/20' : '待评阅'}
            ${latestAttempt.scores ? `<br><span style="font-size: 0.875rem;">查看 <a href="#" onclick="viewSubmission('${latestAttempt.id}'); return false;" style="color: var(--primary-color);">上次评阅详情</a></span>` : ''}
        </p>`;
    }

    document.getElementById('writing-task-info').innerHTML = `
        <h3>${escapeHtml(task.title)}</h3>
        <p>${escapeHtml(task.prompt)}</p>
        <p style="margin-top: 0.5rem;"><strong>字数要求:</strong> ${task.wordMin}-${task.wordMax}词</p>
        ${attemptInfo}
    `;

    document.getElementById('writing-content').value = '';
    updateWordCount();
    showModal('writing-modal');
}

document.getElementById('writing-content').addEventListener('input', updateWordCount);

function updateWordCount() {
    const content = document.getElementById('writing-content').value;
    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
    document.getElementById('word-count').textContent = wordCount;
}

function saveDraft() {
    const content = document.getElementById('writing-content').value.trim();
    if (!content) {
        alert('请输入作文内容');
        return;
    }

    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const existingDraft = submissions.find(s => 
        s.taskId === currentTaskId && 
        s.studentName === currentUser.name && 
        s.status === 'draft'
    );

    const submission = {
        id: existingDraft ? existingDraft.id : 'sub-' + Date.now(),
        taskId: currentTaskId,
        studentName: currentUser.name,
        content: content,
        wordCount: content.split(/\s+/).length,
        status: 'draft',
        submittedAt: new Date().toISOString()
    };

    if (existingDraft) {
        const index = submissions.findIndex(s => s.id === existingDraft.id);
        submissions[index] = submission;
    } else {
        submissions.push(submission);
    }

    localStorage.setItem('submissions', JSON.stringify(submissions));
    alert('草稿已保存！');
}

function getAIEndpoint() {
    return (localStorage.getItem('aiProxyEndpoint') || '').trim();
}

function saveAIEndpoint() {
    const val = document.getElementById('ai-endpoint').value.trim();
    if (val) localStorage.setItem('aiProxyEndpoint', val);
    else localStorage.removeItem('aiProxyEndpoint');
    updateAIStatus();
    alert(val ? 'AI 评分已启用 / AI grading enabled' : '已切换回规则评分 / Reverted to rule-based grading');
}

function updateAIStatus() {
    const el = document.getElementById('ai-status');
    if (!el) return;
    const on = !!getAIEndpoint();
    el.textContent = on
        ? '当前：Kimi AI 评分 / Currently: Kimi AI grading'
        : '当前：规则评分（未配置 AI）/ Currently: rule-based grading (no AI configured)';
    el.style.color = on ? 'var(--success, #2e7d32)' : 'var(--text-secondary)';
}

function roundHalf(n) { return Math.round(n * 2) / 2; }
function clampScore(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

async function gradeWithAI(submission, task) {
    const endpoint = getAIEndpoint();
    const payload = {
        mode: task.mode,
        taskTitle: task.title,
        taskPrompt: task.prompt || task.description || '',
        criteria: (task.scoringCriteria || []).map(c => ({ name: c.name, score: c.score })),
        wordCount: submission.wordCount,
        content: submission.content,
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
        const resp = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal,
        });
        if (!resp.ok) throw new Error('AI proxy ' + resp.status);
        const data = await resp.json();
        if (!data || data.error) throw new Error(data.error || 'AI error');
        return data;
    } finally {
        clearTimeout(timer);
    }
}

// Build the app-shaped scores object from AI output, falling back to the
// rule-based grader for any value the AI did not supply.
function normalizeAIScores(ai, submission, task) {
    const base = scoreSubmission(submission); // gives coverage, feedback, exampleComparison, rule fallback
    const isPractice = task.mode === 'practice' && task.scoringCriteria;

    if (isPractice) {
        task.scoringCriteria.forEach(c => {
            const name = c.name;
            const isHandwriting = /handwriting|书写/i.test(name);
            if (isHandwriting && !submission.handwritingPhoto) {
                base.customScores[name] = c.score; // typed => full marks
                return;
            }
            const v = ai.criteria && typeof ai.criteria[name] === 'number' ? ai.criteria[name] : null;
            if (v !== null) base.customScores[name] = clampScore(roundHalf(v), 0, c.score);
        });
        base.total = roundHalf(Object.values(base.customScores).reduce((a, b) => a + b, 0));
    } else {
        if (typeof ai.content === 'number') base.content = clampScore(roundHalf(ai.content), 0, 8);
        if (typeof ai.language === 'number') base.language = clampScore(roundHalf(ai.language), 0, 8);
        if (typeof ai.structure === 'number') base.structure = clampScore(roundHalf(ai.structure), 0, 4);
        base.total = roundHalf(base.content + base.language + base.structure);
    }

    if (Array.isArray(ai.grammar) && ai.grammar.length) {
        const clean = ai.grammar
            .filter(g => g && g.original && g.correction && g.original !== g.correction)
            .map(g => ({ original: String(g.original), correction: String(g.correction), explanation: String(g.explanation || '') }));
        if (clean.length) base.grammarErrors = clean;
    }
    if (Array.isArray(ai.strengths) && ai.strengths.length) base.feedback.strengths = ai.strengths.map(String);
    if (Array.isArray(ai.improvements) && ai.improvements.length) base.feedback.improvements = ai.improvements.map(String);
    base.gradedBy = 'kimi-ai';
    return base;
}

// Try Kimi AI grading when an endpoint is configured; otherwise use rules.
async function gradeSubmission(submission) {
    const task = getTaskById(submission.taskId);
    if (!getAIEndpoint()) return scoreSubmission(submission);
    try {
        const ai = await gradeWithAI(submission, task);
        return normalizeAIScores(ai, submission, task);
    } catch (e) {
        console.warn('AI grading failed, falling back to rules:', e);
        return scoreSubmission(submission);
    }
}

async function submitWriting() {
    const content = document.getElementById('writing-content').value.trim();
    if (!content) {
        alert('请输入作文内容');
        return;
    }

    const task = getTaskById(currentTaskId);
    const wordCount = content.split(/\s+/).length;

    // Word count is flexible: 100-220 words is acceptable
    if (wordCount < 100 || wordCount > 220) {
        if (!confirm(`字数(${wordCount})不在建议范围(100-220)内，确定要提交吗？`)) {
            return;
        }
    }

    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const existingDraft = submissions.find(s =>
        s.taskId === currentTaskId &&
        s.studentName === currentUser.name &&
        s.status === 'draft'
    );

    if (existingDraft) {
        submissions.splice(submissions.indexOf(existingDraft), 1);
    }

    const submission = {
        id: 'sub-' + Date.now(),
        taskId: currentTaskId,
        studentName: currentUser.name,
        content: content,
        wordCount: wordCount,
        status: 'submitted',
        submittedAt: new Date().toISOString(),
        mode: currentMode
    };
    
    // Add photo data if uploaded (Practice Mode)
    if (uploadedPhotoData) {
        submission.handwritingPhoto = uploadedPhotoData;
        uploadedPhotoData = null; // Reset after saving
    }

    // Auto-score the submission (Kimi AI when configured, else rule-based)
    const submitBtn = document.getElementById('submit-writing-btn');
    const prevLabel = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = getAIEndpoint() ? 'AI 评分中... / Grading...' : '评分中... / Scoring...';
    }
    try {
        submission.scores = await gradeSubmission(submission);
    } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = prevLabel; }
    }
    submission.grammarCorrections = submission.scores.grammarErrors;
    submission.status = 'ai-scored';

    submissions.push(submission);
    localStorage.setItem('submissions', JSON.stringify(submissions));

    // Auto-extract high-scoring essays (>16) into the materials library.
    if (submission.scores && submission.scores.total > 16) {
        addToKnowledgeBase(submission, 'auto-ai');
    }

    closeModal('writing-modal');

    // Show AI results to student immediately
    showAIResults(submission);
}

function showAIResults(submission) {
    const task = getTaskById(submission.taskId);

    let grammarHTML = '';
    if (submission.grammarCorrections && submission.grammarCorrections.length > 0) {
        grammarHTML = `
            <div class="feedback-section" style="margin-top: 1.5rem;">
                <h4>✏️ 语法修正 / Grammar Corrections (${submission.grammarCorrections.length})</h4>
                <div class="grammar-corrections">
                    ${submission.grammarCorrections.map(c => `
                        <div class="grammar-item">
                            <span class="grammar-error">${escapeHtml(c.original)}</span>
                            <span class="grammar-arrow">→</span>
                            <span class="grammar-correct">${escapeHtml(c.correction)}</span>
                            <span class="grammar-explain">${escapeHtml(c.explanation)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } else {
        grammarHTML = `
            <div class="feedback-section" style="margin-top: 1.5rem;">
                <h4>✏️ 语法修正 / Grammar Corrections</h4>
                <p style="color: var(--success, #2e7d32); margin-top: 0.5rem;">✓ 未发现明显语法错误，继续保持！/ No obvious grammar errors found. Well done!</p>
            </div>
        `;
    }
    
    // Example comparison HTML
    let exampleComparisonHTML = '';
    if (submission.scores.feedback.exampleComparison) {
        const comp = submission.scores.feedback.exampleComparison;
        exampleComparisonHTML = `
            <div class="feedback-section" style="margin-top: 1.5rem; background: #f0f9ff; padding: 1rem; border-radius: 0.5rem; border-left: 4px solid var(--primary-color);">
                <h4>📚 范文对比 / Example Comparison</h4>
                <p style="margin: 0.5rem 0;"><strong>相似范文 / Similar Example:</strong> ${escapeHtml(comp.title)}</p>
                <p style="margin: 0.5rem 0;"><strong>范文得分 / Example Score:</strong> ${comp.totalScore}/20</p>
                <p style="margin: 0.5rem 0;"><strong>相似度 / Similarity:</strong> ${comp.similarity}%</p>
                ${comp.commentary ? `<p style="margin: 0.5rem 0; color: var(--text-secondary);"><strong>点评 / Commentary:</strong> ${escapeHtml(comp.commentary)}</p>` : ''}
            </div>
        `;
    }

    document.getElementById('results-content').innerHTML = `
        <div class="task-info-card">
            <h3>${escapeHtml(task.title)}</h3>
            <p>AI 自动评分结果 / AI Auto-Scoring Results</p>
            <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.8;">教师还可以调整分数并添加评语 / Teacher can adjust scores and add comments</p>
        </div>

        <div class="review-layout">
            <div class="review-left">
                <h3>我的作文 / My Writing</h3>
                <div class="content-display">${highlightGrammarErrors(escapeHtml(submission.content), submission.grammarCorrections)}</div>
                <div style="margin-top: 1rem; color: var(--text-secondary);">
                    字数: ${submission.wordCount}词
                </div>
            </div>
            <div class="review-right">
                <h3>AI 评分结果 / AI Scores</h3>
                <div class="scores-display">
                    ${task.mode === 'practice' && task.scoringCriteria ? `
                        <div class="custom-scores-display">
                            ${task.scoringCriteria.map(criterion => `
                                <div class="custom-score-item">
                                    <div class="custom-score-label">${escapeHtml(criterion.name)}</div>
                                    <div class="custom-score-value">${submission.scores.customScores?.[criterion.name] || '-'} <span class="score-total">/ ${criterion.score}</span></div>
                                </div>
                            `).join('')}
                        </div>
                    ` : `
                        <div class="score-item">
                            <span class="score-label">内容 / Content</span>
                            <span class="score-value">${submission.scores.content} <span class="score-total">/ 8</span></span>
                        </div>
                        <div class="score-item">
                            <span class="score-label">语言 / Language</span>
                            <span class="score-value">${submission.scores.language} <span class="score-total">/ 8</span></span>
                        </div>
                        <div class="score-item">
                            <span class="score-label">结构 / Structure</span>
                            <span class="score-value">${submission.scores.structure} <span class="score-total">/ 4</span></span>
                        </div>
                    `}
                    <div class="total-score">
                        <div class="total-score-value">${submission.scores.total}</div>
                        <div class="total-score-label">总分 / Total / 20</div>
                    </div>
                </div>

                <div class="feedback-display">
                    <div class="feedback-section">
                        <h4>✓ 优点 / Strengths</h4>
                        <ul>
                            ${submission.scores.feedback.strengths.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="feedback-section">
                        <h4>→ 改进建议 / Suggestions</h4>
                        <ul>
                            ${submission.scores.feedback.improvements.map(i => `<li>${escapeHtml(i)}</li>`).join('')}
                        </ul>
                    </div>
                    ${grammarHTML}
                    ${exampleComparisonHTML}
                </div>
            </div>
        </div>

        <div style="margin-top: 1.5rem; text-align: center;">
            <button onclick="closeModal('results-modal'); loadStudentDashboard();" class="btn btn-primary">关闭 / Close</button>
        </div>
    `;

    showModal('results-modal');
    loadStudentDashboard();
}

function checkGrammar(content) {
    const corrections = [];
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);

    // ---- Shared morphology helpers (used to build concrete corrections) ----
    const PAST = {go:'went',come:'came',see:'saw',meet:'met',have:'had',do:'did',make:'made',take:'took',give:'gave',get:'got',find:'found',think:'thought',know:'knew',say:'said',tell:'told',ask:'asked',write:'wrote',read:'read',run:'ran',walk:'walked',sit:'sat',stand:'stood',sleep:'slept',wake:'woke',drive:'drove',fly:'flew',swim:'swam',ride:'rode',buy:'bought',bring:'brought',begin:'began',choose:'chose',speak:'spoke',break:'broke',forget:'forgot',lose:'lost',teach:'taught',understand:'understood',wear:'wore',catch:'caught',draw:'drew',grow:'grew',cut:'cut',eat:'ate',drink:'drank',put:'put',let:'let',set:'set',hit:'hit',hurt:'hurt',shut:'shut',split:'split',spread:'spread',cost:'cost',feel:'felt',hear:'heard',leave:'left',lend:'lent',lie:'lay',mean:'meant',pay:'paid',ring:'rang',rise:'rose',sell:'sold',send:'sent',shake:'shook',shine:'shone',shoot:'shot',sing:'sang',sink:'sank',slide:'slid',smell:'smelt',spell:'spelt',spend:'spent',spill:'spilt',spit:'spat',steal:'stole',stick:'stuck',sting:'stung',swear:'swore',sweep:'swept',swing:'swung',tear:'tore',throw:'threw',win:'won',hide:'hid',lead:'led',light:'lit',build:'built',hold:'held',keep:'kept'};
    const PART = {hold:'held',keep:'kept',make:'made',take:'taken',give:'given',get:'got',find:'found',see:'seen',hear:'heard',feel:'felt',let:'let',have:'had',do:'done',go:'gone',come:'come',bring:'brought',send:'sent',write:'written',read:'read',speak:'spoken',tell:'told',ask:'asked',show:'shown',teach:'taught',build:'built',break:'broken',choose:'chosen',draw:'drawn',drive:'driven',eat:'eaten',fall:'fallen',fly:'flown',forget:'forgotten',grow:'grown',hide:'hidden',know:'known',lead:'led',leave:'left',lend:'lent',lie:'lain',lose:'lost',mean:'meant',meet:'met',pay:'paid',put:'put',ride:'ridden',ring:'rung',rise:'risen',run:'run',say:'said',sell:'sold',set:'set',shake:'shaken',shine:'shone',shoot:'shot',shut:'shut',sing:'sung',sink:'sunk',sit:'sat',sleep:'slept',slide:'slid',smell:'smelt',spell:'spelt',spend:'spent',spill:'spilt',spit:'spat',split:'split',spread:'spread',stand:'stood',steal:'stolen',stick:'stuck',sting:'stung',swear:'sworn',sweep:'swept',swim:'swum',swing:'swung',tear:'torn',think:'thought',throw:'thrown',understand:'understood',wake:'woken',wear:'worn',win:'won'};
    const DOUBLE = new Set(['run','sit','swim','stop','get','put','begin','forget','plan','shop','drop','win','fit','hit','let','set','cut','shut','pat','nod','jog','hug','clap','slip','skip','wrap','chat','dig','rob','rub','ban','pin','slim','trim','grin','spin','stir','occur','refer','prefer','admit','permit','commit','submit','omit','regret','control','compel','expel','repel','excel','fulfil','install']);
    const gerund = (v) => { v = v.toLowerCase(); if (v === 'be') return 'being'; if (v.endsWith('ie')) return v.slice(0, -2) + 'ying'; if (v.endsWith('e') && !v.endsWith('ee')) return v.slice(0, -1) + 'ing'; if (DOUBLE.has(v)) return v + v[v.length - 1] + 'ing'; return v + 'ing'; };
    const IRREG_PLURAL = {man:'men',woman:'women',child:'children',foot:'feet',tooth:'teeth',mouse:'mice',person:'people'};
    const pluralize = (n) => { n = n.toLowerCase(); if (IRREG_PLURAL[n]) return IRREG_PLURAL[n]; if (/(s|x|z|ch|sh)$/.test(n)) return n + 'es'; if (/[^aeiou]y$/.test(n)) return n.slice(0, -1) + 'ies'; return n + 's'; };
    const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
    const ADJ = {importance:'important',success:'successful',difficulty:'difficult',possibility:'possible',ability:'able',capacity:'capable',beautifully:'beautiful',quickly:'quick',slowly:'slow',carefully:'careful',happily:'happy',sadly:'sad',angrily:'angry'};
    const AUX = /^(do|does|did|will|would|can|could|shall|should|may|might|must|to)$/i;
    const SPELL = {recieve:'receive',beleive:'believe',belive:'believe',becouse:'because',beacuse:'because',becuse:'because',wich:'which',thier:'their',freind:'friend',seperate:'separate',definately:'definitely',definatly:'definitely',occured:'occurred',begining:'beginning',refered:'referred',prefered:'preferred',stoping:'stopping',siting:'sitting',runing:'running',swiming:'swimming',puting:'putting',geting:'getting',hopeing:'hoping',makeing:'making',takeing:'taking',haveing:'having',writeing:'writing',driveing:'driving',photoes:'photos',pianoes:'pianos',zeroes:'zeros',studing:'studying',tryed:'tried',carryed:'carried',studyed:'studied',enviroment:'environment',writting:'writing',truely:'truly',untill:'until',goverment:'government',knowlege:'knowledge',succesful:'successful',finaly:'finally',basicly:'basically',usualy:'usually',diffrent:'different',intersting:'interesting',beautifull:'beautiful',wonderfull:'wonderful',carefull:'careful',usefull:'useful',helpfull:'helpful',greatfull:'grateful',althought:'although',alot:'a lot',aswell:'as well',atleast:'at least',incase:'in case',tommorow:'tomorrow',tomorow:'tomorrow',yestoday:'yesterday',beutiful:'beautiful',recive:'receive',neccessary:'necessary',necessery:'necessary',accomodate:'accommodate',oportunity:'opportunity',oppurtunity:'opportunity',experiance:'experience',expirience:'experience',importent:'important',improtant:'important',comunication:'communication',comunicate:'communicate',responsability:'responsibility',responsable:'responsible',independant:'independent',existance:'existence',maintainance:'maintenance',pronounciation:'pronunciation',grammer:'grammar',sentance:'sentence',arguement:'argument',developement:'development'};
    const SPELL_RE = new RegExp('\\b(' + Object.keys(SPELL).join('|') + ')\\b', 'gi');

    // Case and capitalization
    const caseErrors = [
        { re: /\bi\s+(am|was|have|had|will|would|can|could|shall|should|may|might|do|did|don't|think|know|want|need|like|love|hope|believe|feel|see|hear|go|went|come|came|make|made|take|took|give|gave|get|got|say|said|tell|told|read|write|wrote|live|lived|work|worked|study|studied|play|played|eat|ate|drink|drank|run|ran|walk|walked|sit|sat|stand|stood|sleep|slept|wake|woke|drive|drove|fly|flew|swim|swam|ride|rode|buy|bought|sell|sold|bring|brought|begin|began|choose|chose|speak|spoke|break|broke|forget|forgot|lose|lost|teach|taught|understand|understood|wear|wore|catch|caught|draw|drew|grow|grew|cut|put|let|set|hit|hurt|shut|split|spread|cost|cast|burst|bid|quit|rid|wet|wed|bet)\b/gi,
          fix: (m) => 'I ' + m[1], why: '第一人称 I 必须大写' },
        // Lowercase word at the start of a sentence / line / email
        { re: /(?<=^|[.!?]\s+|\n\s*)[a-z][a-z']*/g,
          fix: (m) => cap(m[0]),
          skip: (m, idx, content) => {
              const w = m[0].toLowerCase();
              if (w === 'i' || SPELL[w]) return true;
              const before = content.slice(0, idx);
              if (/(?:(?:[a-zA-Z]\.){2,}|(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc)\.)\s*$/i.test(before)) return true;
              return false;
          },
          why: '句首单词首字母应大写' }
    ];

    // Subject-verb agreement — only genuinely wrong combinations, with concrete fixes
    const agreementErrors = [
        { re: /\b(he|she|it)\s+don't\b/gi, fix: (m) => m[1] + " doesn't", why: "第三人称单数用 doesn't" },
        { re: /\b(he|she|it)\s+aren't\b/gi, fix: (m) => m[1] + " isn't", why: "第三人称单数用 isn't" },
        { re: /\b(he|she|it)\s+weren't\b/gi, fix: (m) => m[1] + " wasn't", why: "第三人称单数用 wasn't" },
        { re: /\b(he|she|it)\s+have\b/gi, fix: (m) => m[1] + ' has', skip: (m, idx, src, prev) => AUX.test(prev), why: '第三人称单数用 has（疑问/情态动词后用 have）' },
        { re: /\b(he|she|it)\s+do\s+not\b/gi, fix: (m) => m[1] + " doesn't", why: "第三人称单数否定用 doesn't" },
        { re: /\b(i|we|you|they)\s+doesn't\b/gi, fix: (m) => m[1] + " don't", why: "非第三人称单数用 don't" },
        { re: /\b(we|you|they)\s+isn't\b/gi, fix: (m) => m[1] + " aren't", why: "复数主语用 aren't" },
        { re: /\bi\s+isn't\b/gi, fix: () => 'I am not', why: "I 的否定用 am not" },
        { re: /\b(we|you|they)\s+wasn't\b/gi, fix: (m) => m[1] + " weren't", why: "复数主语用 weren't" },
        { re: /\b(we|you|they)\s+has\b/gi, fix: (m) => m[1] + ' have', why: '复数主语用 have' },
        { re: /\bi\s+has\b/gi, fix: () => 'I have', why: 'I 后用 have' },
        { re: /\bi\s+is\b/gi, fix: () => 'I am', why: 'I 后用 am' },
        { re: /\bi\s+are\b/gi, fix: () => 'I am', why: 'I 后用 am' },
        { re: /\bi\s+were\b/gi, fix: () => 'I was', skip: (m, idx, src, prev) => ['if', 'wish'].includes(prev), why: 'I 后用 was（虚拟语气 if I were 除外）' },
        { re: /\bthese\s+(is|was)\b/gi, fix: (m) => 'these ' + (m[1].toLowerCase() === 'is' ? 'are' : 'were'), why: 'these 后接复数动词' },
        { re: /\bthose\s+(is|was)\b/gi, fix: (m) => 'those ' + (m[1].toLowerCase() === 'is' ? 'are' : 'were'), why: 'those 后接复数动词' },
        { re: /\bthis\s+(are|were)\b/gi, fix: (m) => 'this ' + (m[1].toLowerCase() === 'are' ? 'is' : 'was'), why: 'this 后接单数动词' },
        { re: /\bthat\s+(are|were)\b/gi, fix: (m) => 'that ' + (m[1].toLowerCase() === 'are' ? 'is' : 'was'), why: 'that 后接单数动词' },
        { re: /\bthere\s+is\s+(many|several|two|three|four|five|six|seven|eight|nine|ten|lots of|a lot of|plenty of)\b/gi, fix: (m) => 'there are ' + m[1], why: 'there be 句型：复数用 there are' },
        { re: /\bthere\s+are\s+(a|an|one|much|little)\b/gi, fix: (m) => 'there is ' + m[1], why: 'there be 句型：单数/不可数用 there is' },
        { re: /\bpeople\s+(is|was)\b/gi, fix: (m) => 'people ' + (m[1].toLowerCase() === 'is' ? 'are' : 'were'), why: 'people 是复数，用 are/were' },
        { re: /\bpolice\s+(is|was)\b/gi, fix: (m) => 'police ' + (m[1].toLowerCase() === 'is' ? 'are' : 'were'), why: 'police 是复数，用 are/were' },
        { re: /\bnews\s+(are|were)\b/gi, fix: (m) => 'news ' + (m[1].toLowerCase() === 'are' ? 'is' : 'was'), why: 'news 是不可数名词，用 is/was' },
        { re: /\bthe\s+number\s+of\s+(\w+)\s+(are|were|have)\b/gi, fix: (m) => 'the number of ' + m[1] + ' ' + ({are:'is',were:'was',have:'has'}[m[2].toLowerCase()]), why: 'the number of 作主语，谓语用单数' },
        { re: /\ba\s+number\s+of\s+(\w+)\s+(is|was|has)\b/gi, fix: (m) => 'a number of ' + m[1] + ' ' + ({is:'are',was:'were',has:'have'}[m[2].toLowerCase()]), why: 'a number of 作主语，谓语用复数' },
        { re: /\beach\s+of\s+(\w+)\s+(are|were|have)\b/gi, fix: (m) => 'each of ' + m[1] + ' ' + ({are:'is',were:'was',have:'has'}[m[2].toLowerCase()]), why: 'each of 作主语，谓语用单数' },
        { re: /\bone\s+of\s+(the|my|our|his|her|their|your)\s+([a-z]+)\b/gi,
          fix: (m) => 'one of ' + m[1] + ' ' + pluralize(m[2]),
          skip: (m) => /s$/.test(m[2]) || ['them','us','you','information','advice','knowledge','news','homework','furniture','luggage','baggage','evidence','progress','research','people','men','women','children'].includes(m[2].toLowerCase()),
          why: 'one of 后接复数名词' },
        { re: /\b(them|us|me|him|her)\s+(is|are|was|were|am)\b/gi,
          fix: (m) => { const S = {them:'they',us:'we',me:'I',him:'he',her:'she'}; const s = S[m[1].toLowerCase()]; const v = m[2].toLowerCase(); let nv; if (s === 'I') nv = (v === 'was' || v === 'were') ? 'was' : 'am'; else if (s === 'they' || s === 'we') nv = (v === 'was' || v === 'were') ? 'were' : 'are'; else nv = (v === 'was' || v === 'were') ? 'was' : 'is'; return s + ' ' + nv; },
          why: '作主语用主格代词（them→they, us→we, me→I…）' }
    ];

    // Tense consistency — allows a subject between the time word and the verb
    const TENSE_VERBS = 'go|come|see|meet|have|do|make|take|give|get|find|think|know|say|tell|ask|write|read|run|walk|sit|stand|sleep|wake|drive|fly|swim|ride|buy|bring|begin|choose|speak|break|forget|lose|teach|understand|wear|catch|draw|grow|cut|eat|drink';
    const tenseSkip = (m) => /(?:\bto|\bwill|\bwould|\bcan|\bcould|\bshall|\bshould|\bmay|\bmight|\bmust|\bdid|\bdo|\bdoes|\bnot|\bdon't|\bdoesn't|\bdidn't|\bhave|\bhas|\bhad)\s*$/i.test(m[2]);
    const tenseErrors = [
        { re: new RegExp('\\b(yesterday|last\\s+(?:week|month|year|night|summer|winter|spring|autumn|monday|tuesday|wednesday|thursday|friday|saturday|sunday))\\b([^.!?\\n]*?)\\b(' + TENSE_VERBS + ')\\b', 'gi'),
          fix: (m) => m[0].replace(new RegExp('\\b' + m[3] + '\\b', 'i'), PAST[m[3].toLowerCase()] || m[3] + 'ed'),
          skip: tenseSkip, why: '过去时间状语后动词用过去式' },
        { re: new RegExp('\\b(already)\\b([^.!?\\n]*?)\\b(' + TENSE_VERBS + ')\\b', 'gi'),
          fix: (m) => m[0].replace(new RegExp('\\b' + m[3] + '\\b', 'i'), PAST[m[3].toLowerCase()] || m[3] + 'ed'),
          skip: tenseSkip, why: 'already 常与完成时/过去式连用' }
    ];

    // Article errors (a/an)
    const CONSONANT_SOUND = /^(uni|uniform|united|union|universal|user|use|used|useful|useless|usual|utility|utilize|european|euro|eu|eulogy|ewe|one|once)/i;
    const VOWEL_SILENT_H = /^(hour|honour|honor|heir|honest|honesty|herb)\b/i;
    const articleErrors = [
        { re: /\ba\s+([aeiou]\w+)/gi, fix: (m) => 'an ' + m[1], skip: (m) => CONSONANT_SOUND.test(m[1]), why: '元音音素开头的词前用 an' },
        { re: /\ban\s+([bcdfghjklmnpqrstvwxyz]\w+)/gi, fix: (m) => 'a ' + m[1], skip: (m) => VOWEL_SILENT_H.test(m[1]), why: '辅音音素开头的词前用 a' },
        { re: /\bgo\s+to\s+home\b/gi, fix: () => 'go home', why: 'go home 中间不加 to' },
        { re: /\b(protect|save|clean|pollute|damage|destroy)\s+environment\b/gi, fix: (m) => m[1] + ' the environment', why: 'environment 前需加 the' },
        { re: /\b(a|an)\s+(information|advice|knowledge|news|homework|furniture|luggage|baggage|evidence|progress|research)\b/gi, fix: (m) => m[2], why: '不可数名词前不加 a/an' }
    ];
    
    // Non-finite verb errors (to do / doing)
    const nonFiniteVerbErrors = [
        { re: /\b(enjoy|finish|practice|consider|suggest|avoid|keep|mind|imagine|delay|risk|miss)\s+to\s+(\w+)\b/gi, fix: (m) => m[1] + ' ' + gerund(m[2]), why: '这些动词后接 doing，不接 to do' },
        { re: /\b(want|need|hope|wish|decide|plan|agree|choose|learn|prepare)\s+(go|come|see|do|make|take|give|get|find|know|say|tell|ask|write|read|run|walk|sit|stand|sleep|wake|drive|fly|swim|ride|buy|bring|begin|choose|speak|break|forget|lose|teach|understand|wear|catch|draw|grow|cut|eat|drink)\b/gi, fix: (m) => m[1] + ' to ' + m[2], why: '这些动词后接 to do（want to go）' },
        { re: /\b(sat|stood|lay|remained)\s+(there|here)\s+(\w+)\b/gi, fix: (m) => m[1] + ' ' + m[2] + ' ' + gerund(m[3]), skip: (m) => m[3].toLowerCase().endsWith('ing') || m[3].length <= 2 || m[3].toLowerCase() === 'to', why: 'sat there 后接 doing 作伴随状语' },
        { re: /\b(want|need|hope|wish|expect|decide|plan|agree|choose|learn|prepare|pretend|refuse|seem|manage|offer|promise|fail|afford)\s+(\w+ing)\b/gi, fix: null, skip: (m) => ['something','anything','nothing','everything','morning','evening','building','meaning','feeling'].includes(m[2].toLowerCase()), why: '这些动词后接 to do，不接 doing' },
        { re: /\bhope\s+(you|he|she|they|we|i|him|her|them|us|me|sb|somebody|someone|everyone|everybody)\s+to\b/gi, fix: null, why: 'hope 不接“宾语 + to do”，改用 hope that 从句' },
        { re: /\b(suggest|recommend)\s+(you|he|she|they|we|i|him|her|them|us|me|sb|somebody|someone|everyone|everybody)\s+to\s+(\w+)\b/gi, fix: null, why: 'suggest 不接 sb to do；用 suggest that sb (should) do 或 advise sb to do' }
    ];

    // Preposition & collocation errors
    const prepositionErrors = [
        { re: /\bdepend\s+of\b/gi, fix: () => 'depend on', why: 'depend 后接 on' },
        { re: /\bafraid\s+of\s+to\s+(\w+)\b/gi, fix: (m) => 'afraid to ' + m[1], why: 'afraid to do sth' },
        { re: /\binsist\s+on\s+to\s+(\w+)\b/gi, fix: (m) => 'insist on ' + gerund(m[1]), why: 'insist on 后接 doing' },
        { re: /\bsucceed\s+in\s+to\s+(\w+)\b/gi, fix: (m) => 'succeed in ' + gerund(m[1]), why: 'succeed in 后接 doing' },
        { re: /\bgood\s+in\b/gi, fix: () => 'good at', why: '擅长某事用 good at' },
        { re: /\binterested\s+on\b/gi, fix: () => 'interested in', why: '对…感兴趣用 interested in' },
        { re: /\bafraid\s+from\b/gi, fix: () => 'afraid of', why: '害怕用 afraid of' },
        { re: /\bdifferent\s+with\b/gi, fix: () => 'different from', why: '与…不同用 different from' },
        { re: /\bsimilar\s+with\b/gi, fix: () => 'similar to', why: '与…相似用 similar to' },
        { re: /\bdespite\s+of\b/gi, fix: () => 'despite', why: 'despite 后不加 of（in spite of 才加 of）' },
        { re: /\breturn\s+back\b/gi, fix: () => 'return', why: 'return 已含“回”，不加 back' },
        { re: /\brepeat\s+again\b/gi, fix: () => 'repeat', why: 'repeat 已含“再”，不加 again' },
        { re: /\bdiscuss\s+(about|on)\b/gi, fix: () => 'discuss', why: 'discuss 是及物动词，不加 about/on' },
        { re: /\bmarry\s+with\b/gi, fix: () => 'marry', why: 'marry sb，不加 with' },
        { re: /\bserve\s+for\b/gi, fix: () => 'serve', why: 'serve sb/sth，不加 for' },
        { re: /\bemphasize\s+on\b/gi, fix: () => 'emphasize', why: 'emphasize 是及物动词，不加 on' },
        { re: /\bmention\s+about\b/gi, fix: () => 'mention', why: 'mention 是及物动词，不加 about' },
        { re: /\benter\s+into\s+(the|a|an|my|his|her|our|their)?\s*(room|hall|classroom|building|house|school|university|college|park|garden|library|museum|city|country)\b/gi, fix: (m) => 'enter ' + (m[1] ? m[1] + ' ' : '') + m[2], why: '进入某地用 enter，不加 into' },
        { re: /\b(contact|contacted)\s+with\s+(him|her|them|me|us|you|sb|somebody|someone|the|a|my|his|her|our|their)\b/gi, fix: (m) => m[1] + ' ' + m[2], why: 'contact sb，不加 with' },
        { re: /\b(lack|lacks|lacked)\s+of\b/gi, fix: (m) => m[1], skip: (m, idx, src, prev) => ['a', 'the'].includes(prev), why: 'lack 作动词时及物，不加 of' },
        { re: /\baccording\s+to\s+me\b/gi, fix: () => 'in my opinion', why: '“依我看”用 in my opinion，不用 according to me' },
        { re: /\b(should|could|would|must|might|may)\s+of\b/gi, fix: (m) => m[1] + ' have', why: '情态动词 + have，不是 of' },
        { re: /\bbecause\s+of\s+(?=(?:i|we|he|she|they|it|you)\s+(?:am|is|are|was|were|have|has|had|will|would|can|could|do|does|did|like|love|want|need|think|know|feel|enjoy|go|went|come|came)\b)/gi, fix: () => 'because', why: 'because of 后接名词/代词；接从句用 because' }
    ];

    // Countable/uncountable noun errors
    const UNCOUNT_PLURAL = {informations:'information',advices:'advice',knowledges:'knowledge',homeworks:'homework',furnitures:'furniture',luggages:'luggage',baggages:'baggage',evidences:'evidence',progresses:'progress',researches:'research'};
    const nounErrors = [
        { re: new RegExp('\\b(' + Object.keys(UNCOUNT_PLURAL).join('|') + ')\\b', 'gi'), fix: (m) => UNCOUNT_PLURAL[m[1].toLowerCase()], why: '不可数名词没有复数形式' },
        { re: /\bmany\s+(information|advice|knowledge|news|homework|furniture|luggage|baggage|evidence|progress|research)\b/gi, fix: (m) => 'much ' + m[1], why: '不可数名词用 much，不用 many' },
        { re: /\bfew\s+(information|advice|knowledge|news|homework|furniture|luggage|baggage|evidence|progress|research)\b/gi, fix: (m) => 'little ' + m[1], why: '不可数名词用 little，不用 few' },
        { re: /\b(a|an)\s+(informations|advices|knowledges|homeworks|furnitures|luggages|baggages|evidences|progresses|researches)\b/gi, fix: (m) => UNCOUNT_PLURAL[m[2].toLowerCase()], why: '不可数名词不加 a/an，也没有复数' }
    ];

    // Common Chinglish / conjunction / comparative errors (bounded within a sentence)
    const stripWord = (s, w) => s.replace(new RegExp('\\b' + w + '\\b', 'i'), '').replace(/\s{2,}/g, ' ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').trim();
    const chinglishPatterns = [
        { re: /\bplay\s+(computer|phone|mobile)\b/gi, fix: (m) => 'use the ' + m[1], why: '中式英语：play computer/phone → use the computer/phone' },
        { re: /\b(open|close)\s+(the\s+|your\s+)?(computer|light|fan|tv|radio|air conditioner)\b/gi, fix: (m) => (m[1].toLowerCase() === 'open' ? 'turn on ' : 'turn off ') + (m[2] || '') + m[3], why: '开关电器用 turn on/off，不用 open/close' },
        { re: /\blearn\s+knowledge\b/gi, fix: () => 'gain knowledge', why: '中式英语：learn knowledge → gain/acquire knowledge' },
        { re: /\bvery\s+(like|love|enjoy|prefer|want|need|hope|wish)\b/gi, fix: (m) => 'really ' + m[1], why: '中式英语：very like → really like' },
        { re: /\bbecause\b[^.!?\n]*?\bso\b/gi, fix: (m) => stripWord(m[0], 'so'), why: 'because 与 so 不能连用，去掉 so' },
        { re: /\b(although|though)\b[^.!?\n]*?\bbut\b/gi, fix: (m) => stripWord(m[0], 'but'), why: 'although/though 与 but 不能连用，去掉 but' },
        { re: /\b(am|is|are|was|were)\s+agree\b/gi, fix: (m) => 'agree', why: 'agree 是动词，不与 be 连用（I agree）' },
        { re: /\b(is|was)\s+belong\b/gi, fix: (m) => m[1].toLowerCase() === 'is' ? 'belongs' : 'belonged', why: 'belong 是动词，不与 be 连用' },
        { re: /\b(is|was)\s+happen\b/gi, fix: (m) => m[1].toLowerCase() === 'is' ? 'happens' : 'happened', why: 'happen 是动词，不与 be 连用' },
        { re: /\bmore\s+(better|worse|bigger|smaller|higher|lower|faster|slower|easier|harder|happier|sadder|longer|shorter|stronger|weaker|younger|older|richer|poorer|nicer|cleaner|safer|cheaper|deeper|wider|narrower|brighter|darker|warmer|cooler|quieter|louder)\b/gi, fix: (m) => m[1], why: '比较级前不加 more（more better → better）' },
        { re: /\bmost\s+(best|worst|biggest|smallest|highest|lowest|fastest|slowest|easiest|hardest|happiest|saddest|longest|shortest|strongest|weakest|youngest|oldest|richest|poorest|nicest|cleanest|safest|cheapest|deepest|widest|brightest|darkest|warmest|coolest|quietest|loudest)\b/gi, fix: (m) => m[1], why: '最高级前不加 most（most best → best）' },
        { re: /\bvery\s+(better|worse|bigger|smaller|higher|lower|faster|slower|easier|harder|happier|sadder|longer|shorter|stronger|weaker|younger|older|more|less)\b/gi, fix: (m) => 'much ' + m[1], why: '修饰比较级用 much，不用 very' }
    ];

    // Word form errors (wrong part of speech)
    const wordFormErrors = [
        { re: /\b(very|extremely|quite|rather|fairly)\s+(importance|success|difficulty|possibility|ability|capacity)\b/gi, fix: (m) => m[1] + ' ' + ADJ[m[2].toLowerCase()], why: '副词修饰形容词，不是名词' },
        { re: /\b(a|an|the|this|that|my|your|his|her|our|their)\s+(beautifully|quickly|slowly|carefully|happily|sadly|angrily)\b/gi, fix: (m) => m[1] + ' ' + ADJ[m[2].toLowerCase()], why: '冠词/代词后接形容词或名词，不是副词' },
        { re: /\b(become|get|turn|grow|becomes|gets|turns|grows|became|got|turned|grew)\s+(quickly|slowly|carefully|happily|sadly|angrily|beautifully)\b/gi, fix: (m) => m[1] + ' ' + ADJ[m[2].toLowerCase()], why: '系动词后接形容词，不是副词' }
    ];

    // Spelling errors (common mistakes, map-driven)
    const spellingErrors = [
        { re: SPELL_RE, fix: (m) => SPELL[m[1].toLowerCase()], why: '拼写错误' }
    ];

    // Sentence structure / punctuation
    const structureErrors = [
        { re: /\bthere\s+(is|are|was|were)\s+\w+\s+(is|are|was|were)\b/gi, fix: null, why: 'there be 句型不能重复使用 be 动词' },
        { re: /([,;:])(?=[A-Za-z])/g, fix: (m) => m[1] + ' ', why: '逗号/分号/冒号后应空一格' }
    ];

    // Verb pattern errors
    const verbPatternErrors = [
        // Passive voice: be + base form → be + past participle
        { re: new RegExp('\\b(be|is|are|was|were|been|being)\\s+(' + Object.keys(PART).join('|') + ')\\b', 'gi'),
          fix: (m) => m[1] + ' ' + PART[m[2].toLowerCase()],
          skip: (m) => !PART[m[2].toLowerCase()],
          why: '被动语态用 be + 过去分词' },
        // Parallel structure: to do and doing
        { re: /\bto\s+(\w+)\s+and\s+(\w+ing)\b/gi, fix: null, why: '平行结构：应为 to do and (to) do' },
        { re: /\b(\w+ing)\s+and\s+to\s+(\w+)\b/gi, fix: null, why: '平行结构：应为 doing and doing' },
        // look forward to + base verb → doing
        { re: /\b(look|looking)\s+forward\s+to\s+(hear|see|meet|get|receive|know|visit|join|attend|reply|watch|play|take|make|go|come|have|do|read|write|learn|try|help|share|enjoy|explore|discover|practice|prepare|organize|create|build|discuss|celebrate|welcome|greet|thank|invite|show|tell|ask|answer|explain|describe|introduce|present|perform|sing|dance|draw|paint|cook|clean|plant|grow|collect|exchange|compare|combine|connect|communicate|cooperate|participate)\b/gi,
          fix: (m) => m[1] + ' forward to ' + gerund(m[2]), why: 'look forward to 后接 doing' }
    ];

    // Collect all errors
    const allErrors = [
        ...caseErrors,
        ...agreementErrors,
        ...tenseErrors,
        ...articleErrors,
        ...prepositionErrors,
        ...nounErrors,
        ...chinglishPatterns,
        ...wordFormErrors,
        ...spellingErrors,
        ...structureErrors,
        ...verbPatternErrors,
        ...nonFiniteVerbErrors
    ];

    const prevWord = (idx) => {
        const parts = content.slice(0, idx).trim().split(/\s+/);
        return (parts[parts.length - 1] || '').toLowerCase();
    };

    for (const rule of allErrors) {
        const re = rule.re || rule.pattern;
        for (const m of content.matchAll(re)) {
            const matchStr = m[0];
            if (rule.skip && rule.skip(m, m.index, content, prevWord(m.index))) continue;
            if (rule.validator && !rule.validator(matchStr, m, m.index, content)) continue;

            let fixed = null;
            if (rule.fix) fixed = rule.fix(m, content);
            else if (rule.correction) fixed = rule.correction.indexOf('$') !== -1 ? matchStr.replace(re, rule.correction) : rule.correction;

            if (fixed != null && fixed === matchStr) continue;

            corrections.push({
                original: matchStr,
                correction: (fixed != null && fixed !== '') ? fixed : matchStr,
                explanation: rule.why || rule.explanation
            });
        }
    }

    // Repeated words
    for (const m of content.matchAll(/\b(\w+)\s+\1\b/gi)) {
        const w = m[1].toLowerCase();
        if (!['that', 'had', 'very', 'really', 'quite'].includes(w)) {
            corrections.push({ original: m[0], correction: m[1], explanation: '重复单词错误' });
        }
    }

    // De-duplicate by matched text (keep first / most specific)
    const unique = [];
    const seen = new Set();
    for (const c of corrections) {
        const key = c.original.toLowerCase().trim();
        if (!seen.has(key)) { seen.add(key); unique.push(c); }
    }

    return unique;
}

// Detect advanced sentence patterns for bonus scoring
function detectAdvancedPatterns(content) {
    const patterns = {
        relativeClauses: 0,
        nonRestrictiveClauses: 0,
        adverbialInversion: 0,
        itPatterns: 0,
        emphasisPatterns: 0,
        participleAdverbial: 0,
        withCompound: 0,
        onlyInversion: 0
    };
    
    // Relative clauses (which/who/that)
    const relativeMatches = content.match(/\b\w+\s+(which|who|that)\s+\w+/gi) || [];
    patterns.relativeClauses = relativeMatches.length;
    
    // Non-restrictive relative clauses (, which...)
    const nonRestrictiveMatches = content.match(/,\s*which\s+\w+/gi) || [];
    patterns.nonRestrictiveClauses = nonRestrictiveMatches.length;
    
    // Adverbial inversion (adj./adv. + as + subject + verb)
    const inversionMatches = content.match(/\b\w+(ly)?\s+as\s+\w+\s+\w+/gi) || [];
    patterns.adverbialInversion = inversionMatches.filter(m => /tired\s+as|happy\s+as|difficult\s+as|hard\s+as/i.test(m)).length;
    
    // It patterns (It is adj. for sb. to do)
    const itPatternMatches = content.match(/\bit\s+is\s+\w+\s+for\s+\w+\s+to\s+\w+/gi) || [];
    patterns.itPatterns = itPatternMatches.length;
    
    // Emphasis patterns (It is ... that)
    const emphasisMatches = content.match(/\bit\s+is\s+.+?\s+that\s+/gi) || [];
    patterns.emphasisPatterns = emphasisMatches.length;
    
    // Participle as adverbial (Doing/Done..., main clause)
    const participleMatches = content.match(/\b\w+ing,\s+\w+/gi) || [];
    patterns.participleAdverbial = participleMatches.length;
    
    // With compound structure (with + object + complement)
    const withMatches = content.match(/\bwith\s+\w+\s+\w+(ed|ing)\b/gi) || [];
    patterns.withCompound = withMatches.length;
    
    // Only inversion (Only + adverbial + auxiliary + subject)
    const onlyMatches = content.match(/\bonly\s+\w+\s+(can|could|will|would|shall|should|do|does|did)\s+\w+/gi) || [];
    patterns.onlyInversion = onlyMatches.length;
    
    return patterns;
}

function highlightGrammarErrors(content, corrections) {
    if (!corrections || corrections.length === 0) return content;

    let highlighted = content;
    for (let c of corrections) {
        if (c.original !== c.correction) {
            const regex = new RegExp(c.original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
            highlighted = highlighted.replace(regex, `<span class="highlight-error">${c.original}</span>`);
        }
    }
    return highlighted;
}

// AI Scoring
// Bump this whenever the scoring engine changes so stored AI scores refresh.
const SCORING_VERSION = 7;

// Re-run the current engine over previously AI-scored submissions once per
// version bump. Teacher-published ('published') scores are left untouched.
function rescoreSubmissionsForVersion() {
    if (localStorage.getItem('scoringVersion') === String(SCORING_VERSION)) return;
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    let changed = false;
    submissions.forEach(s => {
        if (s.status === 'ai-scored' && s.content) {
            try {
                s.scores = scoreSubmission(s);
                s.grammarCorrections = s.scores.grammarErrors;
                changed = true;
            } catch (e) { /* keep existing score on any edge case */ }
        }
    });
    if (changed) localStorage.setItem('submissions', JSON.stringify(submissions));
    localStorage.setItem('scoringVersion', String(SCORING_VERSION));
}

function scoreSubmission(submission) {
    const task = getTaskById(submission.taskId);
    const content = submission.content.toLowerCase();
    const wordCount = submission.wordCount;

    // Analyze content based on task requirements
    const mainPoints = extractMainPoints(task.prompt);
    const coverage = analyzeCoverage(content, mainPoints);
    
    // Check if this is Practice Mode with custom criteria
    if (task.mode === 'practice' && task.scoringCriteria) {
        return scoreSubmissionPracticeMode(submission, task, content, coverage, mainPoints);
    }

    // Test Mode: Standard Beijing Gaokao scoring
    return scoreSubmissionTestMode(submission, task, content, coverage, mainPoints);
}

// Find similar examples for calibration
function findSimilarExamples(task, submission) {
    const examples = JSON.parse(localStorage.getItem('examples') || '[]');
    
    // Examples are bound to a single task — only compare within the same task.
    const relevantExamples = examples.filter(ex => ex.taskId && ex.taskId === task.id);
    
    // Calculate similarity scores based on content features
    const submissionWords = submission.content.toLowerCase().split(/\s+/).length;
    const submissionSentences = submission.content.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    
    return relevantExamples.map(ex => {
        const exWords = ex.content.toLowerCase().split(/\s+/).length;
        const exSentences = ex.content.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
        
        // Simple similarity based on length
        const wordSimilarity = 1 - Math.abs(submissionWords - exWords) / Math.max(submissionWords, exWords);
        const sentenceSimilarity = 1 - Math.abs(submissionSentences - exSentences) / Math.max(submissionSentences, exSentences);
        
        return {
            example: ex,
            similarity: (wordSimilarity + sentenceSimilarity) / 2
        };
    }).sort((a, b) => b.similarity - a.similarity);
}

// Calibrate scores based on similar examples
function calibrateWithExamples(scores, similarExamples, task) {
    if (similarExamples.length === 0) return scores;
    
    // Use top 3 most similar examples
    const topExamples = similarExamples.slice(0, 3);
    
    // Calculate average scores from examples
    const avgTotalScore = topExamples.reduce((sum, item) => sum + item.example.totalScore, 0) / topExamples.length;
    
    // Adjust scores to be closer to example averages (with 30% weight)
    const calibrationWeight = 0.3;
    
    if (task.mode === 'practice' && task.scoringCriteria) {
        // Calibrate each criterion
        task.scoringCriteria.forEach(criterion => {
            const criterionName = criterion.name;
            const lname = criterionName.toLowerCase();
            // Handwriting is a fixed rule-based value — never calibrate it.
            if (lname.includes('书写') || lname.includes('handwriting')) return;

            // Only examples that actually record this criterion count as calibration signal.
            const sampleScores = topExamples
                .map(item => item.example.criterionScores && item.example.criterionScores[criterionName])
                .filter(v => typeof v === 'number' && v > 0);
            if (sampleScores.length === 0) return; // no reliable reference → keep rule-based score

            const currentScore = scores.customScores[criterionName] || 0;
            const avgCriterionScore = sampleScores.reduce((a, b) => a + b, 0) / sampleScores.length;

            scores.customScores[criterionName] = Math.round(
                (currentScore * (1 - calibrationWeight) + avgCriterionScore * calibrationWeight) * 2
            ) / 2;
        });
        
        // Recalculate total
        scores.total = Math.round(
            Object.values(scores.customScores).reduce((a, b) => a + b, 0) * 2
        ) / 2;
    }
    
    return scores;
}

function scoreSubmissionPracticeMode(submission, task, content, coverage, mainPoints) {
    const wordCount = submission.wordCount || (content.split(/\s+/).filter(Boolean).length);
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const grammarErrors = checkGrammar(submission.content);
    const errorCount = grammarErrors.length;

    // Shared quality signals used across criteria (fixes "everything scores ~base").
    const words = content.split(/\s+/).filter(Boolean);
    const wordTokens = words.map(w => w.replace(/[^a-z']/gi, '')).filter(Boolean);
    const uniqueTokens = new Set(wordTokens).size;
    const lexical = wordTokens.length ? uniqueTokens / wordTokens.length : 0; // 0..1
    const sCount = Math.max(sentences.length, 1);
    const avgSentenceLen = wordTokens.length ? wordTokens.length / sCount : 0;
    const complexity = Math.max(0, Math.min(1, (avgSentenceLen - 6) / 12)); // 6 words→0, 18+→1
    const vocab = Math.max(0, Math.min(1, (lexical - 0.35) / 0.35));        // 0.35→0, 0.7+→1

    // Length adequacy: a thin answer must not score like a full one.
    let lengthFactor;
    if (wordCount < 40) lengthFactor = 0.45;
    else if (wordCount < 70) lengthFactor = 0.65;
    else if (wordCount < 100) lengthFactor = 0.85;
    else if (wordCount <= 180) lengthFactor = 1.0;
    else lengthFactor = 0.97;

    const customScores = {};
    const criteriaMap = {
        '内容': 'content',
        'content': 'content',
        '语言': 'language',
        'language': 'language',
        '结构': 'structure',
        'structure': 'structure',
        '书写': 'handwriting',
        'handwriting': 'handwriting'
    };
    
    // Score each custom criterion
    task.scoringCriteria.forEach(criterion => {
        const criterionName = criterion.name.toLowerCase();
        let score = 0;
        const maxScore = criterion.score;
        
        // Content scoring — relevance (coverage) + substance, scaled by length
        if (criterionName.includes('内容') || criterionName.includes('content')) {
            const reliable = mainPoints.length > 0 && coverage.confident !== false;
            const covRatio = reliable ? (coverage.covered / coverage.total) : 0.55;

            const hasNumbers = /\d+/.test(content);
            const hasSpecificPlaces = /\b(park|museum|library|school|center|hall|garden|square)\b/i.test(content);
            const hasSpecificActivities = /\b(visit|learn|experience|explore|discover|practice|create|build|organize|prepare|performance|competition|show|market)\b/i.test(content);
            const hasReasons = /\b(because|since|as|reason|due to|in order to|so that)\b/i.test(content);
            const hasBenefits = /\b(benefit|helpful|important|valuable|meaningful|useful|good for|good chance|contribute to|relax)\b/i.test(content);
            const hasFeelings = /\b(excited|happy|glad|pleased|delighted|interested|inspired|motivated|encouraged|fun|enjoy)\b/i.test(content);
            const depthIndicators = [hasNumbers, hasSpecificPlaces, hasSpecificActivities, hasReasons, hasBenefits, hasFeelings].filter(Boolean).length;

            // Relevance drives 40%–95%; depth adds a little; length scales the whole thing.
            let base = 0.4 + 0.5 * covRatio;
            if (depthIndicators >= 5) base += 0.06;
            else if (depthIndicators >= 3) base += 0.03;
            base = Math.min(0.9, base); // even a near-perfect answer caps at ~4.5/5
            score = maxScore * base * lengthFactor;
        }

        // Language scoring — accuracy + complexity + range, scaled by length
        else if (criterionName.includes('语言') || criterionName.includes('language')) {
            const eRate = errorCount / sCount;
            const accuracy = 1 - Math.min(0.5, eRate * 0.8 + errorCount * 0.02);

            let q = accuracy * 0.5 + complexity * 0.3 + vocab * 0.2; // 0..1
            score = maxScore * (0.25 + 0.58 * q) * lengthFactor;

            // Small credit for genuine advanced structures
            const advancedPatterns = detectAdvancedPatterns(submission.content);
            const patternCount = Object.values(advancedPatterns).reduce((a, b) => a + b, 0);
            if (patternCount >= 4) score = Math.min(maxScore, score + maxScore * 0.04);
            else if (patternCount >= 2) score = Math.min(maxScore, score + maxScore * 0.02);

            score = Math.max(maxScore * 0.2, score); // small floor so nothing is 0
        }

        // Structure scoring — real organisation earned, scaled by length
        else if (criterionName.includes('结构') || criterionName.includes('structure')) {
            const hasGreeting = /^dear\s+\w+/i.test(content.trim());
            const hasClosing = /\b(yours|best regards|sincerely|truly)\b/i.test(content);
            const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0).length;
            const connectorCount = (content.match(/\b(first|second|third|finally|as for|besides|moreover|however|therefore|in addition|in conclusion|what's more)\b/gi) || []).length;

            let feat = 0;
            if (hasGreeting && hasClosing) feat += 0.1;
            if (paragraphs >= 3) feat += 0.2;
            else if (paragraphs === 2) feat += 0.1;
            if (connectorCount >= 1) feat += 0.1;
            if (connectorCount >= 3) feat += 0.1;
            // Coherent, developed paragraphs (needs real sentences, not fragments)
            if (paragraphs >= 3 && avgSentenceLen >= 9 && wordCount >= 80) feat += 0.05;

            score = maxScore * (0.15 + feat) * Math.sqrt(lengthFactor);
            score = Math.min(maxScore, score);
        }

        // Handwriting scoring — typed (no photo) gets full marks; photo is teacher-reviewed
        else if (criterionName.includes('书写') || criterionName.includes('handwriting')) {
            if (submission.handwritingPhoto) {
                score = maxScore * 0.7; // placeholder until teacher reviews the photo
            } else {
                // Digital/typed submission: no handwriting to judge → full marks.
                score = maxScore;
            }
        }
        
        // Generic criterion - give base score
        else {
            score = maxScore * 0.7;
        }
        
        customScores[criterion.name] = Math.round(score * 2) / 2;
    });
    
    // Calculate total
    const totalScore = Object.values(customScores).reduce((a, b) => a + b, 0);
    
    let scores = {
        customScores: customScores,
        total: Math.round(totalScore * 2) / 2,
        coverage: coverage,
        feedback: null,
        grammarErrors: grammarErrors
    };
    
    // Calibrate with examples if available
    const similarExamples = findSimilarExamples(task, submission);
    if (similarExamples.length > 0) {
        scores = calibrateWithExamples(scores, similarExamples, task);
    }
    
    // Generate feedback
    // Find matching criteria for feedback (flexible matching for custom criterion names)
    let feedbackContentScore = 0, feedbackLanguageScore = 0, feedbackStructureScore = 0;
    task.scoringCriteria.forEach(criterion => {
        const name = criterion.name.toLowerCase();
        if (name.includes('内容') || name.includes('content')) {
            feedbackContentScore = customScores[criterion.name] || 0;
        } else if (name.includes('语言') || name.includes('language')) {
            feedbackLanguageScore = customScores[criterion.name] || 0;
        } else if (name.includes('结构') || name.includes('structure')) {
            feedbackStructureScore = customScores[criterion.name] || 0;
        }
    });
    scores.feedback = generateFeedback(coverage, feedbackContentScore, feedbackLanguageScore, feedbackStructureScore, content, grammarErrors);
    
    // Add example comparison to feedback
    if (similarExamples.length > 0) {
        const topExample = similarExamples[0].example;
        scores.feedback.exampleComparison = {
            title: topExample.title,
            totalScore: topExample.totalScore,
            similarity: Math.round(similarExamples[0].similarity * 100),
            commentary: topExample.commentary
        };
    }
    
    return scores;
}

function scoreSubmissionTestMode(submission, task, content, coverage, mainPoints) {
    const wordCount = submission.wordCount;
    
    // Score Content (0-8) - Balanced criteria
    let contentScore = 0;
    // If we have no extractable main points or the coverage match wasn't
    // reliable, use a neutral base instead of collapsing to 0.
    const reliableCoverage = mainPoints.length > 0 && coverage.confident !== false;
    const coveragePercent = reliableCoverage ? (coverage.covered / coverage.total) * 100 : 75;

    // Base score from coverage - reasonable base (with a floor)
    if (coveragePercent >= 100) {
        contentScore = 4.5;
    } else if (coveragePercent >= 80) {
        contentScore = 4.0;
    } else if (coveragePercent >= 60) {
        contentScore = 3.5;
    } else {
        contentScore = Math.max(2.0, coveragePercent / 60 * 3.5);
    }

    // Richness and specificity checks - much stricter
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const uniqueSentences = new Set(sentences);
    const sentenceDiversity = uniqueSentences.size / Math.max(sentences.length, 1);

    // Check for specific details and examples
    const hasNumbers = /\d+/.test(content);
    const hasSpecificPlaces = /\b(park|museum|library|school|center|hall|garden|square)\b/i.test(content);
    const hasSpecificActivities = /\b(visit|learn|experience|explore|discover|practice|create|build|organize|prepare)\b/i.test(content);
    const hasReasons = /\b(because|since|as|reason|due to|in order to|so that)\b/i.test(content);
    const hasBenefits = /\b(benefit|helpful|important|valuable|meaningful|useful|good for|contribute to)\b/i.test(content);
    const hasFeelings = /\b(excited|happy|glad|pleased|delighted|interested|inspired|motivated|encouraged)\b/i.test(content);

    // Count depth indicators
    const depthIndicators = [hasNumbers, hasSpecificPlaces, hasSpecificActivities, hasReasons, hasBenefits, hasFeelings].filter(Boolean).length;

    // Check for elaboration (sentences with more than 15 words)
    const longSentences = sentences.filter(s => s.trim().split(/\s+/).length > 15).length;
    const elaborationRatio = longSentences / Math.max(sentences.length, 1);

    // Apply richness bonuses - much harder to get high scores
    if (depthIndicators >= 5 && elaborationRatio >= 0.3 && sentenceDiversity >= 0.8) {
        contentScore = Math.min(6.5, contentScore + 2.0); // Excellent richness
    } else if (depthIndicators >= 4 && elaborationRatio >= 0.2) {
        contentScore = Math.min(6.0, contentScore + 1.5); // Good richness
    } else if (depthIndicators >= 3) {
        contentScore = Math.min(5.5, contentScore + 1.0); // Basic richness
    } else if (depthIndicators >= 2) {
        contentScore = Math.min(5.0, contentScore + 0.5); // Minimal richness
    }

    // Penalty for shallow content (short sentences, little detail)
    const avgSentenceLength = content.split(/\s+/).length / Math.max(sentences.length, 1);
    if (avgSentenceLength < 8 && depthIndicators < 2) {
        contentScore = Math.max(0, contentScore - 1.5); // Very shallow
    } else if (avgSentenceLength < 10 && depthIndicators < 3) {
        contentScore = Math.max(0, contentScore - 0.8); // Somewhat shallow
    }

    // Penalty for repetitive content
    if (sentenceDiversity < 0.5) {
        contentScore = Math.max(0, contentScore - 1.0);
    }

    // Penalty for off-topic content
    const offTopicPatterns = ['great wall', 'forbidden city', 'beijing duck', 'last year', 'with my parents', 'went to', 'visited the'];
    const offTopicCount = offTopicPatterns.filter(p => content.includes(p)).length;
    if (offTopicCount >= 3) {
        contentScore = Math.max(0, contentScore - 3);
    } else if (offTopicCount >= 2) {
        contentScore = Math.max(0, contentScore - 2);
    } else if (offTopicCount >= 1) {
        contentScore = Math.max(0, contentScore - 1);
    }

    contentScore = Math.max(0, Math.min(8, contentScore)); // Final cap at 8

    // Score Language (0-8) - balanced, rate-based to tolerate checker false-positives
    let languageScore = 5.0; // neutral-good base ("mostly accurate" middle band)

    // Advanced vocabulary
    const advancedWords = ['delighted', 'initiative', 'immersed', 'sustainable', 'appreciate', 'inspired', 'rewarding', 'representative', 'administration', 'engaging', 'meaningful', 'significant', 'valuable', 'beneficial', 'constructive', 'productive', 'enriching', 'fascinating', 'remarkable', 'extraordinary'];
    const advancedCount = advancedWords.filter(w => content.includes(w)).length;
    languageScore += Math.min(1.5, advancedCount * 0.3);

    // Complex sentence structures
    const hasParticiples = /\b\w+ing\s+\w+/i.test(content);
    const hasConditionals = /\b(if|when|while|as long as|in case|provided that)\b/i.test(content);
    const hasRelativeClauses = /\b(which|that|who|whom|whose)\b/i.test(content);
    const hasPassive = /\b(is|are|was|were|be|been|being)\s+\w+ed\b/i.test(content);
    const hasSubjunctive = /\b(wish|if only|as if|as though|suggest|recommend|insist)\b/i.test(content);
    const complexCount = [hasParticiples, hasConditionals, hasRelativeClauses, hasPassive, hasSubjunctive].filter(Boolean).length;
    languageScore += Math.min(1.2, complexCount * 0.3);

    // Advanced sentence patterns (inversion, cleft, with-compound, etc.)
    const advancedPatterns = detectAdvancedPatterns(submission.content);
    const patternCount = Object.values(advancedPatterns).reduce((a, b) => a + b, 0);
    if (patternCount >= 4) languageScore += 0.8;
    else if (patternCount >= 2) languageScore += 0.5;
    else if (patternCount >= 1) languageScore += 0.3;

    // Sentence-length variety
    const sentenceLengths = sentences.map(s => s.trim().split(/\s+/).length);
    const avgLength = sentenceLengths.reduce((a, b) => a + b, 0) / Math.max(sentenceLengths.length, 1);
    const lengthVariation = sentenceLengths.filter(l => Math.abs(l - avgLength) > 5).length / Math.max(sentenceLengths.length, 1);
    if (lengthVariation > 0.3) languageScore += 0.4;

    // Grammar errors — penalise by DENSITY (errors per sentence), not raw count,
    // capped so false positives can't wreck the score.
    const grammarErrors = checkGrammar(submission.content);
    const errorCount = grammarErrors.length;
    const sentenceCount = Math.max(sentences.length, 1);
    const errorRate = errorCount / sentenceCount;
    let grammarPenalty = Math.min(2.5, errorRate * 3.5 + errorCount * 0.1);
    languageScore -= grammarPenalty;

    // Mild penalty for repetitive simple phrasing.
    const simplePhrases = ['i think', 'we can', 'it is good', 'very good', 'i like', 'i want', 'we should', 'it is'];
    const simpleCount = simplePhrases.filter(p => content.includes(p)).length;
    if (simpleCount >= 5) languageScore -= 1.0;
    else if (simpleCount >= 3) languageScore -= 0.5;
    else if (simpleCount >= 2) languageScore -= 0.2;

    languageScore = Math.max(2.0, Math.min(8, languageScore)); // floor 2, cap 8

    // Score Structure (0-4) — organization signals only (not task-locked wording)
    let structureRawScore = 4.0; // base /8

    const hasGreeting = /^dear\s+\w+/i.test(content.trim());
    const hasClosing = /\b(yours|best regards|sincerely|truly)\b/i.test(content);
    const hasClearParagraphs = content.split('\n\n').length >= 3;
    const hasLogicalOrder = /\b(first|second|third|finally|as for|besides|moreover|however|therefore|in addition|in conclusion|what's more)\b/i.test(content);

    if (hasGreeting && hasClosing) structureRawScore += 0.8;
    if (hasClearParagraphs) structureRawScore += 0.9;
    if (hasLogicalOrder) structureRawScore += 0.9;

    // Clear topic sentences at paragraph starts.
    const paragraphStarts = content.split('\n\n').map(p => p.trim().split('.')[0]);
    const hasTopicSentences = paragraphStarts.filter(p => p.length > 20).length >= 2;
    if (hasTopicSentences) structureRawScore += 0.5;

    // Light penalty only when clearly unstructured (no greeting AND one blob).
    if (!hasGreeting && content.split('\n\n').length < 2) structureRawScore -= 1.0;

    structureRawScore = Math.max(0, Math.min(8, structureRawScore));
    let structureScore = structureRawScore / 2;


    // Calculate total
    const totalScore = Math.round((contentScore + languageScore + structureScore) * 2) / 2;

    // Gentle top-end guard: reserve 18-20 for genuinely strong, well-covered,
    // accurate essays. Components are already balanced, so no harsh mid-tier cuts.
    if (totalScore >= 18) {
        const isExceptional = advancedCount >= 5 && complexCount >= 3 && coveragePercent >= 100 &&
                             offTopicCount === 0 && errorCount <= 2 && depthIndicators >= 5 &&
                             sentenceDiversity >= 0.8 && elaborationRatio >= 0.3;
        if (!isExceptional) {
            const cap = 17.0;
            const ratio = cap / totalScore;
            contentScore = Math.round(contentScore * ratio * 2) / 2;
            languageScore = Math.round(languageScore * ratio * 2) / 2;
            structureScore = Math.round(structureScore * ratio * 2) / 2;
        }
    }

    // Generate feedback
    const feedback = generateFeedback(coverage, contentScore, languageScore, structureScore, content, grammarErrors);

    return {
        content: Math.round(contentScore * 2) / 2,
        language: Math.round(languageScore * 2) / 2,
        structure: Math.round(structureScore * 2) / 2,
        total: Math.round((Math.round(contentScore * 2) / 2 + Math.round(languageScore * 2) / 2 + Math.round(structureScore * 2) / 2) * 2) / 2,
        coverage: coverage,
        feedback: feedback,
        grammarErrors: grammarErrors
    };
}

// Extract the required "main points" from a Chinese/English prompt.
// Handles numbered points whether each is on its own line or all inline,
// and supports separators ． . 、 ) ） .
function extractMainPoints(prompt) {
    if (!prompt) return [];
    // Collapse whitespace/newlines so inline numbering is handled uniformly.
    const p = prompt.replace(/\s+/g, ' ');
    const markerRe = /(\d{1,2})\s*[．.、)）]/g;
    const marks = [...p.matchAll(markerRe)];
    if (marks.length === 0) return [];

    const points = [];
    for (let i = 0; i < marks.length; i++) {
        const start = marks[i].index + marks[i][0].length;
        const end = i + 1 < marks.length ? marks[i + 1].index : p.length;
        let seg = p.slice(start, end).trim();
        // Trim trailing punctuation and stop at a closing 句号 if present.
        seg = seg.replace(/[；;、,，\s]+$/, '').split('。')[0].trim();
        if (seg.length >= 1 && seg.length <= 40 && /[\u4e00-\u9fa5A-Za-z]/.test(seg)) {
            points.push(seg);
        }
    }
    return points;
}

// Small bilingual glossary so a Chinese main point can be matched against an
// English essay. Extend freely — this only backs the rule-based fallback; the
// AI grader (Kimi) handles content understanding directly.
const COVERAGE_GLOSSARY = {
    '活动形式': ['form', 'type', 'kind', 'style', 'way', 'activity', 'event', 'organize', 'hold'],
    '活动内容': ['content', 'visit', 'learn', 'experience', 'activity', 'participate', 'take part', 'do'],
    '活动安排': ['schedule', 'arrange', 'plan', 'time', 'first', 'then', 'finally'],
    '建议': ['suggest', 'recommend', 'advice', 'should', 'could', 'propose'],
    '邀请': ['invite', 'invitation', 'welcome', 'join'],
    '感谢': ['thank', 'grateful', 'appreciate', 'thanks'],
    '介绍': ['introduce', 'introduction', 'about', 'which is'],
    '目的': ['purpose', 'aim', 'to', 'in order to', 'so as to', 'aimed at'],
    '意义': ['meaning', 'significant', 'important', 'benefit', 'helpful', 'value', 'help'],
    '感受': ['feel', 'feeling', 'excited', 'happy', 'glad', 'pleased', 'delighted', 'impressed'],
    '时间': ['time', ' morning', ' afternoon', " o'clock", 'date', 'june', 'july', 'monday'],
    '地点': ['place', 'location', 'park', 'school', 'museum', 'library', 'center', 'hall', 'square', 'here', 'there'],
    '主题': ['theme', 'topic', 'subject', 'titled', 'named'],
    '准备': ['prepare', 'preparation', 'ready', 'get ready'],
    '注意事项': ['notice', 'attention', 'should', 'must', 'remember', 'keep in mind']
};

// Build English search terms for one main point.
function englishTermsForPoint(point) {
    const terms = new Set();
    // Exact/loose glossary hits (point contains the key, or key contains point).
    for (const [zh, enList] of Object.entries(COVERAGE_GLOSSARY)) {
        if (point.includes(zh) || zh.includes(point)) enList.forEach(e => terms.add(e.toLowerCase()));
    }
    // Any English words already present in the point itself.
    (point.replace(/[^A-Za-z]/g, ' ').match(/[a-z]{3,}/gi) || []).forEach(w => terms.add(w.toLowerCase()));
    // 2-char CJK sub-tokens as a last-resort literal (works if the essay quotes Chinese).
    const cjk = point.match(/[一-龥]{2,}/g);
    if (cjk) cjk.forEach(seg => { for (let i = 0; i + 2 <= seg.length; i++) terms.add(seg.substr(i, 2)); });
    return [...terms];
}

// Tolerant coverage analysis. Returns { covered, total, details, confident }.
// A point counts as covered if the essay contains any of its English terms.
// If we cannot derive meaningful terms (rare/unseen topic), we fall back to an
// on-topic heuristic instead of scoring 0, and mark confident=false.
function analyzeCoverage(content, mainPoints) {
    const total = Math.max(mainPoints.length, 1);
    const contentLower = content.toLowerCase();
    // Strip greeting/closing noise for length estimate.
    const essayHasSubstance = content.trim().split(/\s+/).length >= 60;
    let covered = 0;
    let confident = true;
    const details = [];

    for (let point of mainPoints) {
        const terms = englishTermsForPoint(point)
            .filter(t => t.length >= 2)
            .sort((a, b) => b.length - a.length); // longest/most-specific first
        const usable = terms.filter(t => /[a-z ]/.test(t));
        let isCovered = false;
        if (usable.length > 0) {
            isCovered = usable.some(t => contentLower.includes(t.toLowerCase()));
        } else {
            // No translatable terms → can't judge reliably; don't penalise hard.
            isCovered = essayHasSubstance;
            confident = false;
        }
        if (isCovered) covered++;
        details.push({ point: point, covered: isCovered });
    }

    return { covered, total: mainPoints.length || 1, details, confident };
}

function generateFeedback(coverage, contentScore, languageScore, structureScore, content, grammarErrors = []) {
    const strengths = [];
    const improvements = [];

    // Content feedback - stricter
    if (contentScore >= 6.5) {
        strengths.push('内容充实，要点覆盖全面，细节丰富');
    } else if (contentScore >= 5) {
        strengths.push('基本覆盖了主要要点');
        improvements.push('内容可以更加具体和丰富，添加更多细节、例子和理由');
    } else if (contentScore >= 3.5) {
        improvements.push('内容较为简单，需要更多细节和具体例子来支撑观点');
    } else {
        improvements.push('内容不够充实，需要覆盖所有要求的要点并添加具体细节');
    }

    // Language feedback - stricter
    if (languageScore >= 6.5) {
        strengths.push('语言丰富，使用了高级词汇和复杂句式');
    } else if (languageScore >= 5) {
        strengths.push('语言基本正确');
        improvements.push('尝试使用更多样的句式（如分词短语、条件句、被动语态）和高级词汇');
    } else if (languageScore >= 3.5) {
        improvements.push('语言较为简单，建议学习使用复杂句式和高级表达');
    } else {
        improvements.push('语言基础需要加强，注意语法准确性和句式多样性');
    }

    // Grammar feedback
    if (grammarErrors.length > 0) {
        if (grammarErrors.length >= 8) {
            improvements.push(`语法错误较多（${grammarErrors.length}处），需要仔细检查并改正`);
        } else if (grammarErrors.length >= 5) {
            improvements.push(`有${grammarErrors.length}处语法错误需要注意`);
        } else {
            improvements.push(`有${grammarErrors.length}处小错误需要修正`);
        }

        // Add specific grammar suggestions
        const errorTypes = {};
        grammarErrors.forEach(e => {
            const type = e.explanation.split('：')[0];
            errorTypes[type] = (errorTypes[type] || 0) + 1;
        });

        const topErrors = Object.entries(errorTypes).sort((a, b) => b[1] - a[1]).slice(0, 3);
        if (topErrors.length > 0) {
            improvements.push(`主要语法问题：${topErrors.map(([type, count]) => `${type}(${count}处)`).join('、')}`);
        }
    }

    // Structure feedback - stricter
    if (structureScore >= 3.5) {
        strengths.push('结构清晰，组织合理，逻辑流畅');
    } else if (structureScore >= 2.5) {
        improvements.push('注意段落组织，使用过渡词使逻辑更加清晰');
    } else {
        improvements.push('结构需要改进，建议按照"开头-主体-结尾"组织内容，并使用逻辑连接词');
    }

    // Coverage feedback
    if (coverage.covered < coverage.total) {
        const missing = coverage.details.filter(d => !d.covered).map(d => d.point);
        improvements.push(`缺少以下要点: ${missing.join(', ')}`);
    }

    return {
        strengths: strengths,
        improvements: improvements
    };
}

// Review Submission
function reviewSubmission(submissionId) {
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const submission = submissions.find(s => s.id === submissionId);

    if (!submission) return;

    currentSubmissionId = submissionId;
    const task = getTaskById(submission.taskId);

    // Auto-score if not scored yet
    if (!submission.scores) {
        submission.scores = scoreSubmission(submission);
        submission.grammarCorrections = submission.scores.grammarErrors;
        submission.status = 'ai-scored';
        const index = submissions.findIndex(s => s.id === submissionId);
        submissions[index] = submission;
        localStorage.setItem('submissions', JSON.stringify(submissions));
    }

    // Display content with grammar highlights
    document.getElementById('review-content').innerHTML = `<div class="content-display">${highlightGrammarErrors(escapeHtml(submission.content), submission.grammarCorrections)}</div>`;

    // Display scores
    document.getElementById('review-scores').innerHTML = `
        <div class="score-item">
            <span class="score-label">内容 / Content</span>
            <span class="score-value">${submission.scores.content} <span class="score-total">/ 8</span></span>
        </div>
        <div class="score-item">
            <span class="score-label">语言 / Language</span>
            <span class="score-value">${submission.scores.language} <span class="score-total">/ 8</span></span>
        </div>
        <div class="score-item">
            <span class="score-label">结构 / Structure</span>
            <span class="score-value">${submission.scores.structure} <span class="score-total">/ 4</span></span>
        </div>
        <div class="total-score">
            <div class="total-score-value">${submission.scores.total}</div>
            <div class="total-score-label">总分 / Total / 20</div>
        </div>
    `;

    // Display feedback
    let grammarFeedbackHTML = '';
    if (submission.grammarCorrections && submission.grammarCorrections.length > 0) {
        grammarFeedbackHTML = `
            <div class="feedback-section" style="margin-top: 1rem;">
                <h4>✏️ 语法修正 / Grammar Corrections (${submission.grammarCorrections.length})</h4>
                <div class="grammar-corrections">
                    ${submission.grammarCorrections.slice(0, 5).map(c => `
                        <div class="grammar-item">
                            <span class="grammar-error">${escapeHtml(c.original)}</span>
                            <span class="grammar-arrow">→</span>
                            <span class="grammar-correct">${escapeHtml(c.correction)}</span>
                            <span class="grammar-explain">${escapeHtml(c.explanation)}</span>
                        </div>
                    `).join('')}
                    ${submission.grammarCorrections.length > 5 ? `<p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 0.5rem;">还有 ${submission.grammarCorrections.length - 5} 处修正...</p>` : ''}
                </div>
            </div>
        `;
    }

    document.getElementById('review-feedback').innerHTML = `
        <div class="feedback-section">
            <h4>✓ 优点 / Strengths</h4>
            <ul>
                ${submission.scores.feedback.strengths.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
            </ul>
        </div>
        <div class="feedback-section">
            <h4>→ 改进建议 / Suggestions</h4>
            <ul>
                ${submission.scores.feedback.improvements.map(i => `<li>${escapeHtml(i)}</li>`).join('')}
            </ul>
        </div>
        ${grammarFeedbackHTML}
    `;

    // Set adjustment inputs
    document.getElementById('adjust-content').value = submission.scores.content;
    document.getElementById('adjust-language').value = submission.scores.language;
    document.getElementById('adjust-structure').value = submission.scores.structure;
    document.getElementById('teacher-comments').value = submission.teacherComments || '';

    showModal('review-modal');
}

function publishScores() {
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const index = submissions.findIndex(s => s.id === currentSubmissionId);

    if (index === -1) return;

    const contentScore = parseFloat(document.getElementById('adjust-content').value);
    const languageScore = parseFloat(document.getElementById('adjust-language').value);
    const structureScore = parseFloat(document.getElementById('adjust-structure').value);
    const teacherComments = document.getElementById('teacher-comments').value;

    submissions[index].scores.content = contentScore;
    submissions[index].scores.language = languageScore;
    submissions[index].scores.structure = structureScore;
    submissions[index].scores.total = Math.round((contentScore + languageScore + structureScore) * 2) / 2;
    submissions[index].teacherComments = teacherComments;
    submissions[index].status = 'published';
    submissions[index].publishedAt = new Date().toISOString();

    localStorage.setItem('submissions', JSON.stringify(submissions));

    if (submissions[index].scores.total > 16) {
        addToKnowledgeBase(submissions[index]);
    }

    closeModal('review-modal');
    alert('成绩已发布！' + (submissions[index].scores.total > 16 ? '\n该作文得分超过16分，已自动添加到素材库。' : ''));
    loadTeacherDashboard();
}

function addToKnowledgeBase(submission, sourceLabel) {
    const task = getTaskById(submission.taskId);
    const theme = task ? detectTheme(task.prompt) : '通用';
    const themeMap = {
        '环保': '环保/Environmental Protection',
        '文化交流': '文化交流/Cultural Exchange',
        '志愿服务': '志愿服务/Volunteer Service',
        '校园生活': '校园生活/Campus Life',
        '科技': '科技/Technology',
        '健康': '健康/Health',
        '通用': '通用/General'
    };
    const materialTheme = themeMap[theme] || '通用/General';

    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    // Avoid duplicates: only one auto-material per submission.
    if (submission.id && materials.some(m => m.fromSubmissionId === submission.id)) {
        return false;
    }

    const summary = summarizeContent(submission.content);
    materials.push({
        id: 'mat-' + Date.now(),
        theme: materialTheme,
        title: `高分作文素材 (${submission.scores.total}分) - ${task ? task.title : '未知任务'}`,
        content: summary,
        keywords: extractKeywords(submission.content),
        source: sourceLabel || 'auto',
        taskId: submission.taskId || null,
        fromSubmissionId: submission.id || null,
        originalScore: submission.scores.total,
        createdAt: new Date().toISOString()
    });

    localStorage.setItem('materials', JSON.stringify(materials));
    return true;
}

function summarizeContent(content) {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const keyPatterns = {
        suggestions: /suggest|recommend|advice|think.*should|could|might/i,
        activities: /activity|event|visit|trip|walk|festival|program/i,
        reasons: /because|since|as|reason|due to/i,
        benefits: /benefit|helpful|good|great|important|valuable/i
    };

    const keySentences = sentences.filter(s =>
        Object.values(keyPatterns).some(p => p.test(s))
    );

    const result = keySentences.length > 0 ? keySentences : sentences;
    return result.map(s => s.trim()).join('. ') + '.';
}

function extractKeywords(content) {
    const lower = content.toLowerCase();
    const keywordPool = [
        'sustainable development', 'environmental awareness', 'cultural heritage',
        'community service', 'volunteer spirit', 'traditional culture',
        'cross-cultural communication', 'green living', 'social responsibility',
        'meaningful experience', 'positive impact', 'make a contribution'
    ];
    return keywordPool.filter(k => lower.includes(k));
}

// View Submission (Student)
function viewSubmission(submissionId) {
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    const submission = submissions.find(s => s.id === submissionId);

    if (!submission || !submission.scores) return;

    const task = getTaskById(submission.taskId);

    let grammarHTML = '';
    if (submission.grammarCorrections && submission.grammarCorrections.length > 0) {
        grammarHTML = `
            <div class="feedback-section" style="margin-top: 1.5rem;">
                <h4>✏️ 语法修正 / Grammar Corrections (${submission.grammarCorrections.length})</h4>
                <div class="grammar-corrections">
                    ${submission.grammarCorrections.map(c => `
                        <div class="grammar-item">
                            <span class="grammar-error">${escapeHtml(c.original)}</span>
                            <span class="grammar-arrow">→</span>
                            <span class="grammar-correct">${escapeHtml(c.correction)}</span>
                            <span class="grammar-explain">${escapeHtml(c.explanation)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    } else {
        grammarHTML = `
            <div class="feedback-section" style="margin-top: 1.5rem;">
                <h4>✏️ 语法修正 / Grammar Corrections</h4>
                <p style="color: var(--success, #2e7d32); margin-top: 0.5rem;">✓ 未发现明显语法错误，继续保持！/ No obvious grammar errors found. Well done!</p>
            </div>
        `;
    }

    const statusText = submission.status === 'published' ? '教师已评阅' : 'AI自动评分';
    const statusClass = submission.status === 'published' ? 'status-published' : 'status-reviewed';

    document.getElementById('results-content').innerHTML = `
        <div class="task-info-card">
            <h3>${escapeHtml(task.title)}</h3>
            <p>${escapeHtml(task.prompt)}</p>
            <div style="margin-top: 0.75rem;">
                <span class="status-badge ${statusClass}">${statusText}</span>
                ${submission.status === 'ai-scored' ? '<p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.8;">教师还可以调整分数并添加评语</p>' : ''}
            </div>
        </div>

        <div class="review-layout">
            <div class="review-left">
                <h3>我的作文 / My Writing</h3>
                <div class="content-display">${highlightGrammarErrors(escapeHtml(submission.content), submission.grammarCorrections)}</div>
                <div style="margin-top: 1rem; color: var(--text-secondary);">
                    字数: ${submission.wordCount}词 |
                    提交时间: ${new Date(submission.submittedAt).toLocaleString('zh-CN')}
                </div>
            </div>
            <div class="review-right">
                <h3>评分结果 / Scores</h3>
                <div class="scores-display">
                    <div class="score-item">
                        <span class="score-label">内容 / Content</span>
                        <span class="score-value">${submission.scores.content} <span class="score-total">/ 8</span></span>
                    </div>
                    <div class="score-item">
                        <span class="score-label">语言 / Language</span>
                        <span class="score-value">${submission.scores.language} <span class="score-total">/ 8</span></span>
                    </div>
                    <div class="score-item">
                        <span class="score-label">结构 / Structure</span>
                        <span class="score-value">${submission.scores.structure} <span class="score-total">/ 4</span></span>
                    </div>
                    <div class="total-score">
                        <div class="total-score-value">${submission.scores.total}</div>
                        <div class="total-score-label">总分 / Total / 20</div>
                    </div>
                </div>

                <div class="feedback-display">
                    <div class="feedback-section">
                        <h4>✓ 优点 / Strengths</h4>
                        <ul>
                            ${submission.scores.feedback.strengths.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="feedback-section">
                        <h4>→ 改进建议 / Suggestions</h4>
                        <ul>
                            ${submission.scores.feedback.improvements.map(i => `<li>${escapeHtml(i)}</li>`).join('')}
                        </ul>
                    </div>
                    ${grammarHTML}
                    ${submission.teacherComments ? `
                        <div class="feedback-section">
                            <h4>💬 教师评语 / Teacher Comments</h4>
                            <p style="color: var(--text-secondary); line-height: 1.8;">${escapeHtml(submission.teacherComments)}</p>
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>
    `;

    showModal('results-modal');
}

// Example Management
function showAddExample() {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    if (tasks.length === 0) {
        alert('请先创建任务再添加范文 / Please create a task before adding examples.');
        return;
    }
    document.getElementById('example-form').reset();

    // Populate task dropdown (task is now required — no general option).
    const taskSelect = document.getElementById('example-task-link');
    taskSelect.innerHTML = '<option value="">请选择任务 / Select a task…</option>' +
        tasks.map(task => `<option value="${task.id}">${escapeHtml(task.title)}</option>`).join('');

    // Show criteria scores based on mode (defaults to Test-Mode criteria until a task is chosen).
    updateExampleCriteriaScores();

    showModal('example-modal');
}

function updateExampleCriteriaScores() {
    const taskId = document.getElementById('example-task-link').value;
    const container = document.getElementById('example-criteria-container');
    
    if (taskId) {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        const task = tasks.find(t => t.id === taskId);
        
        if (task && task.mode === 'practice' && task.scoringCriteria) {
            container.innerHTML = task.scoringCriteria.map(criterion => `
                <div class="scoring-criterion">
                    <label style="flex:1;">${criterion.name} (/${criterion.score})</label>
                    <input type="number" class="example-criterion-score" data-name="${criterion.name}" 
                           min="0" max="${criterion.score}" step="0.5" placeholder="得分" style="width:100px;">
                </div>
            `).join('');
            return;
        }
    }
    
    // Default: Test Mode criteria
    container.innerHTML = `
        <div class="scoring-criterion">
            <label style="flex:1;">内容 Content (/8)</label>
            <input type="number" class="example-criterion-score" data-name="内容 Content" 
                   min="0" max="8" step="0.5" placeholder="得分" style="width:100px;">
        </div>
        <div class="scoring-criterion">
            <label style="flex:1;">语言 Language (/8)</label>
            <input type="number" class="example-criterion-score" data-name="语言 Language" 
                   min="0" max="8" step="0.5" placeholder="得分" style="width:100px;">
        </div>
        <div class="scoring-criterion">
            <label style="flex:1;">结构 Structure (/4)</label>
            <input type="number" class="example-criterion-score" data-name="结构 Structure" 
                   min="0" max="4" step="0.5" placeholder="得分" style="width:100px;">
        </div>
    `;
}

function saveExample() {
    const title = document.getElementById('example-title').value.trim();
    const scoreBand = document.getElementById('example-score-band').value;
    const totalScore = parseFloat(document.getElementById('example-total-score').value);
    const taskId = document.getElementById('example-task-link').value;
    const content = document.getElementById('example-content').value.trim();
    const commentary = document.getElementById('example-commentary').value.trim();
    
    if (!title || !content || isNaN(totalScore)) {
        alert('请填写标题、内容和总分 / Please fill in title, content and total score');
        return;
    }
    if (!taskId) {
        alert('请选择关联任务（范文必须绑定到具体题目）/ Please choose a task — examples must be tied to one.');
        return;
    }
    
    // Collect criterion scores
    const criterionScores = {};
    document.querySelectorAll('.example-criterion-score').forEach(input => {
        const name = input.dataset.name;
        const score = parseFloat(input.value);
        if (!isNaN(score)) {
            criterionScores[name] = score;
        }
    });
    
    const examples = JSON.parse(localStorage.getItem('examples') || '[]');
    examples.push({
        id: 'example-' + Date.now(),
        title: title,
        scoreBand: scoreBand,
        totalScore: totalScore,
        taskId: taskId || null,
        criterionScores: criterionScores,
        content: content,
        commentary: commentary,
        createdAt: new Date().toISOString()
    });
    
    localStorage.setItem('examples', JSON.stringify(examples));
    closeModal('example-modal');
    renderExamplesList();
    renderExamplesListStudent();
    alert('范文添加成功！/ Example added successfully!');
}

function viewExample(exampleId) {
    const examples = JSON.parse(localStorage.getItem('examples') || '[]');
    const example = examples.find(e => e.id === exampleId);
    
    if (!example) return;
    
    const badgeClass = example.scoreBand === '17-19' ? 'badge-excellent' : 
                      example.scoreBand === '13-15' ? 'badge-good' : 'badge-pass';
    
    document.getElementById('results-content').innerHTML = `
        <div class="task-info-card">
            <h3>${escapeHtml(example.title)}</h3>
            <span class="badge ${badgeClass}" style="font-top: 0.5rem;">${example.scoreBand}分</span>
        </div>
        
        <div class="review-left" style="margin-bottom: 1.5rem;">
            <h3>作文内容 / Content</h3>
            <div class="content-display">${escapeHtml(example.content)}</div>
        </div>
        
        ${example.commentary ? `
            <div class="feedback-display">
                <div class="feedback-section">
                    <h4>📝 点评 / Commentary</h4>
                    <p style="color: var(--text-secondary); line-height: 1.8;">${escapeHtml(example.commentary)}</p>
                </div>
            </div>
        ` : ''}
    `;
    
    showModal('results-modal');
}

function deleteExample(exampleId) {
    if (!confirm('确定要删除这篇范文吗？')) return;
    
    let examples = JSON.parse(localStorage.getItem('examples') || '[]');
    examples = examples.filter(e => e.id !== exampleId);
    localStorage.setItem('examples', JSON.stringify(examples));
    renderExamplesList();
    renderExamplesListStudent();
}

// Task Analysis View
function viewTaskAnalysis(taskId) {
    const task = getTaskById(taskId);
    if (!task || !task.analysis) return;
    
    const analysis = task.analysis;
    
    document.getElementById('analysis-content').innerHTML = `
        <div class="task-info-card">
            <h3>${escapeHtml(task.title)}</h3>
            <p><strong>主题:</strong> ${analysis.theme}</p>
        </div>
        
        <div class="analysis-section">
            <h3>要点分析 / Main Points</h3>
            <ul class="analysis-list">
                ${analysis.mainPoints.map((p, i) => `<li><strong>要点${i+1}:</strong> ${escapeHtml(p)}</li>`).join('')}
            </ul>
        </div>
        
        <div class="analysis-section">
            <h3>思维导图 / Mindmap</h3>
            <div class="mindmap-container">
                <div class="mindmap-center">${escapeHtml(analysis.mindmap.centralTopic)}</div>
                <div class="mindmap-branches">
                    ${analysis.mindmap.branches.map(branch => `
                        <div class="mindmap-branch">
                            <div class="branch-topic">${escapeHtml(branch.topic)}</div>
                            <div class="branch-ideas">
                                <strong>建议:</strong>
                                <ul>${branch.ideas.map(idea => `<li>${escapeHtml(idea)}</li>`).join('')}</ul>
                                <strong>好表达:</strong>
                                <ul>${branch.usefulExpressions.map(exp => `<li>${escapeHtml(exp)}</li>`).join('')}</ul>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
        
        <div class="analysis-section">
            <h3>相关素材 / Related Materials</h3>
            ${analysis.relatedMaterials.length > 0 ? `
                <div class="materials-grid">
                    ${analysis.relatedMaterials.map(mat => `
                        <div class="material-card-small">
                            <div class="material-title">${escapeHtml(mat.title)}</div>
                            <div class="material-content">${escapeHtml(mat.content)}</div>
                        </div>
                    `).join('')}
                </div>
            ` : '<p>暂无相关素材</p>'}
        </div>
        
        <div class="analysis-section">
            <h3>评分指导 / Scoring Guidance</h3>
            <div class="guidance-card">
                <p><strong>18+分标准:</strong> ${analysis.scoringGuidance.highScoreCriteria}</p>
                <p><strong>主题要点:</strong> ${analysis.scoringGuidance.themeSpecificNotes}</p>
                <p><strong>常见错误:</strong> ${analysis.scoringGuidance.commonMistakes.join(', ')}</p>
            </div>
        </div>
    `;
    
    showModal('analysis-modal');
}

// Material Bank
function renderMaterialsList() {
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    const container = document.getElementById('materials-list');
    const filterContainer = document.getElementById('theme-filters');
    
    // Get unique themes
    const themes = [...new Set(materials.map(m => m.theme))];
    
    // Render theme filters
    filterContainer.innerHTML = `
        <button onclick="filterMaterials('all')" class="theme-filter-btn active" data-theme="all">全部 / All</button>
        ${themes.map(t => `<button onclick="filterMaterials('${t}')" class="theme-filter-btn" data-theme="${t}">${t}</button>`).join('')}
    `;
    
    if (materials.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"></div><h3>暂无素材</h3><p>添加写作素材帮助学生积累好内容</p></div>';
        return;
    }

    container.innerHTML = materials.map(mat => `
        <div class="card material-card" data-theme="${mat.theme}">
            <div class="card-header">
                <div class="card-title">${escapeHtml(mat.title)}</div>
                <div style="display: flex; gap: 0.5rem; align-items: center;">
                    <span class="badge badge-good">${mat.theme.split('/')[0]}</span>
                    ${mat.source === 'auto' ? '<span class="badge badge-excellent">自动收录</span>' : ''}
                </div>
            </div>
            <div class="card-content">${escapeHtml(mat.content)}</div>
            <div class="material-keywords">
                ${mat.keywords.map(k => `<span class="keyword-tag">${escapeHtml(k)}</span>`).join('')}
            </div>
            <div class="card-actions">
                <button onclick="deleteMaterial('${mat.id}')" class="btn btn-danger btn-small">删除</button>
            </div>
        </div>
    `).join('');
}

function filterMaterials(theme) {
    document.querySelectorAll('.theme-filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === theme);
    });
    
    document.querySelectorAll('.material-card').forEach(card => {
        if (theme === 'all' || card.dataset.theme === theme) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function showAddMaterial() {
    document.getElementById('material-form').reset();
    showModal('material-modal');
}

function saveMaterial() {
    const theme = document.getElementById('material-theme').value;
    const title = document.getElementById('material-title').value.trim();
    const content = document.getElementById('material-content').value.trim();
    const keywordsStr = document.getElementById('material-keywords').value.trim();
    
    if (!title || !content) {
        alert('请填写标题和内容');
        return;
    }
    
    const keywords = keywordsStr ? keywordsStr.split(',').map(k => k.trim()) : [];
    
    const materials = JSON.parse(localStorage.getItem('materials') || '[]');
    materials.push({
        id: 'mat-' + Date.now(),
        theme: theme,
        title: title,
        content: content,
        keywords: keywords,
        createdAt: new Date().toISOString()
    });
    
    localStorage.setItem('materials', JSON.stringify(materials));
    closeModal('material-modal');
    renderMaterialsList();
    alert('素材添加成功！');
}

function deleteMaterial(materialId) {
    if (!confirm('确定要删除这个素材吗？')) return;
    
    let materials = JSON.parse(localStorage.getItem('materials') || '[]');
    materials = materials.filter(m => m.id !== materialId);
    localStorage.setItem('materials', JSON.stringify(materials));
    renderMaterialsList();
}

// Utility Functions
function getTaskById(taskId) {
    const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    return tasks.find(t => t.id === taskId);
}

function showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize
window.addEventListener('DOMContentLoaded', function() {
    initializeData();
    initializeMode();
    rescoreSubmissionsForVersion();
    
    // Add event listener for example task link
    const taskLinkSelect = document.getElementById('example-task-link');
    if (taskLinkSelect) {
        taskLinkSelect.addEventListener('change', updateExampleCriteriaScores);
    }
    
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showScreen(currentUser.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
        if (currentUser.role === 'teacher') {
            loadTeacherDashboard();
        } else {
            loadStudentDashboard();
        }
    }
});

// Close modal on outside click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });
});

// Data Export/Import for Cross-Device Usage
function exportData() {
    const data = {
        tasks: JSON.parse(localStorage.getItem('tasks') || '[]'),
        submissions: JSON.parse(localStorage.getItem('submissions') || '[]'),
        examples: JSON.parse(localStorage.getItem('examples') || '[]'),
        materials: JSON.parse(localStorage.getItem('materials') || '[]'),
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `gaokao-writing-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    alert('数据导出成功！/ Data exported successfully!');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (!data.tasks || !data.submissions) {
                throw new Error('Invalid data format');
            }
            
            if (confirm(`确定要导入数据吗？这将覆盖当前的所有数据。\nImport data? This will overwrite all current data.\n\n任务 / Tasks: ${data.tasks.length}\n提交 / Submissions: ${data.submissions.length}\n范文 / Examples: ${data.examples?.length || 0}\n素材 / Materials: ${data.materials?.length || 0}`)) {
                localStorage.setItem('tasks', JSON.stringify(data.tasks));
                localStorage.setItem('submissions', JSON.stringify(data.submissions));
                if (data.examples) localStorage.setItem('examples', JSON.stringify(data.examples));
                if (data.materials) localStorage.setItem('materials', JSON.stringify(data.materials));
                
                alert('数据导入成功！/ Data imported successfully!');
                location.reload();
            }
        } catch (error) {
            alert('数据导入失败：文件格式错误 / Import failed: Invalid file format');
            console.error(error);
        }
    };
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
}
