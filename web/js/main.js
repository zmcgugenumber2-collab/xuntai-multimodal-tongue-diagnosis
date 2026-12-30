// 在文件最开始定义全局函数
// 确认删除函数
function confirmDelete(recordId) {
    console.log('Attempting to delete record:', recordId); // 调试日志
    const modal = document.createElement('div');
    modal.className = 'admin-modal';
    modal.innerHTML = `
        <div class="admin-modal-content">
            <h3>验证身份</h3>
            <div class="input-group">
                <label for="delete-password">请输入管理员密码：</label>
                <input type="password" id="delete-password" />
            </div>
            <div class="button-group">
                <button onclick="verifyAndDelete('${recordId}')">确认删除</button>
                <button onclick="closeDeleteModal()">取消</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    // 添加按回车键确认的功能
    const passwordInput = modal.querySelector('#delete-password');
    passwordInput.focus(); // 自动聚焦到密码输入框
    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            verifyAndDelete(recordId);
        }
    });
}

// 验证并删除函数
function verifyAndDelete(recordId) {
    console.log('Verifying password for record:', recordId); // 调试日志
    const passwordInput = document.getElementById('delete-password');
    if (passwordInput.value === '112233') {
        const recordRow = document.querySelector(`tr[data-record-id="${recordId}"]`);
        if (recordRow) {
            recordRow.remove();
            alert('记录已成功删除！');
        } else {
            console.error('未找到要删除的记录:', recordId);
            alert('删除失败：未找到记录');
        }
        closeDeleteModal();
    } else {
        alert('密码错误！');
        passwordInput.value = '';
    }
}

// 关闭删除弹窗函数
function closeDeleteModal() {
    const modal = document.querySelector('.admin-modal');
    if (modal) {
        modal.remove();
    }
}

// 将函数绑定到window对象
window.confirmDelete = confirmDelete;
window.verifyAndDelete = verifyAndDelete;
window.closeDeleteModal = closeDeleteModal;

document.addEventListener('DOMContentLoaded', function() {
    // 添加全局计数器用于轮换诊断案例
    let diagnosisCounter = 0;

    // 添加管理相关的全局变量
    let isAdmin = false;

    // 导航菜单切换
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // 移除所有active类
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));

            // 添加active类到点击的项目
            this.classList.add('active');

            // 显示相应的内容区域
            const sectionId = this.getAttribute('data-section');
            document.getElementById(sectionId).classList.add('active');
        });
    });

    // 图片上传功能
    const uploadBox = document.querySelector('.upload-box');
    const uploadInput = document.getElementById('tongue-image');

    if (uploadBox && uploadInput) {
        uploadBox.addEventListener('click', function() {
            uploadInput.click();
        });

        uploadInput.addEventListener('change', function(e) {
            if (e.target.files.length > 0) {
                handleImageUpload(e.target.files[0]);
            }
        });

        // 拖放功能
        uploadBox.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--primary)';
            this.style.backgroundColor = 'rgba(46, 139, 87, 0.05)';
        });

        uploadBox.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--border)';
            this.style.backgroundColor = 'transparent';
        });

        uploadBox.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--border)';
            this.style.backgroundColor = 'transparent';

            if (e.dataTransfer.files.length > 0) {
                handleImageUpload(e.dataTransfer.files[0]);
            }
        });
    }

    // 查看详情按钮事件
    const viewDetailButtons = document.querySelectorAll('button.btn-primary');
    viewDetailButtons.forEach(button => {
        button.addEventListener('click', function() {
            // 获取表格行的数据
            const row = this.closest('tr');
            const date = row.cells[0].textContent;
            const features = row.cells[1].textContent;
            const status = row.cells[2].querySelector('.status').textContent;

            // 切换到AI诊断界面
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));

            document.querySelector('[data-section="ai-diagnosis"]').classList.add('active');
            document.getElementById('ai-diagnosis').classList.add('active');

            // 可以在这里添加更多逻辑，例如更新AI诊断结果界面的数据
            alert(`查看 ${date} 的详细诊断结果`);
        });
    });

    // 从服务器获取图片列表并显示
    function fetchServerImages() {
        const serverImagesDiv = document.getElementById('server-images');
        if (!serverImagesDiv) return;

        serverImagesDiv.innerHTML = '';

        // 获取当前环境的基础URL
        const baseUrl = window.location.protocol === 'file:' 
            ? 'http://localhost/tongue/taiyusentry'  // 本地文件系统
            : (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
                ? '/tongue/taiyusentry'  // 本地服务器
                : '/tongue/taiyusentry'); // 生产环境

        console.log('Using base URL:', baseUrl); // 调试日志

        fetch(`${baseUrl}/list_images.php`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            },
            credentials: 'include'  // 改为include以支持跨域请求
        })
        .then(response => {
            console.log('List images response status:', response.status); // 调试日志
            if (!response.ok) {
                return response.text().then(text => {
                    throw new Error(`HTTP error! status: ${response.status}, message: ${text}`);
                });
            }
            return response.json();
        })
        .then(data => {
            console.log('List images response data:', data); // 调试日志
            if (data.success && data.images && data.images.length > 0) {
                data.images.forEach(image => {
                    const imageUrl = image.filename.startsWith('http') 
                        ? image.filename 
                        : `http://39.101.69.34/yolov8/uploads/${image.filename}`;
                    
                    const timestamp = new Date(image.timestamp);
                    const id = `T${image.filename.split('.')[0]}`;

                    const newThumb = document.createElement('div');
                    newThumb.className = 'image-thumb';
                    newThumb.innerHTML = `
                        <img src="${imageUrl}" alt="舌象图片" 
                             onerror="this.src='${baseUrl}/images/placeholder.jpg'; this.alt='图片加载失败';">
                        <div class="image-info">
                            <span class="image-id">ID: ${id}</span>
                            <span class="image-time">拍摄时间: ${timestamp.toLocaleString('zh-CN')}</span>
                        </div>
                    `;

                    newThumb.addEventListener('click', () => {
                        // 使用计数器来轮换诊断案例
                        diagnosisCounter = (diagnosisCounter + 1) % 3;
                        const caseNumber = diagnosisCounter + 1;
                        const diagnosisCase = diagnosisCases[`case${caseNumber}`];
                        showDiagnosisView(imageUrl, id, timestamp, diagnosisCase);
                    });

                    serverImagesDiv.appendChild(newThumb);
                });
            } else {
                serverImagesDiv.innerHTML = '<p class="info-message">暂无图片</p>';
            }
        })
        .catch(error => {
            console.error('Error fetching images:', error);
            serverImagesDiv.innerHTML = `<p class="error-message">获取图片列表失败: ${error.message}</p>`;
        });
    }

    // 定义诊断案例库
    const diagnosisCases = {
        case1: {
            title: "脾胃湿热",
            tongueFeatures: {
                quality: "舌质偏红，舌乳头突起明显",
                coating: "无明显舌苔",
                shape: "舌体胖大，有轻微裂纹",
                pulse: "脉浮数"
            },
            conclusion: "您的舌象显示脾胃湿热明显，伴有轻微气虚。舌质偏红表明有内热，舌体胖大且有齿痕，表明湿热内蕴，脾虚水湿内停。建议调理饮食，增加运动，减少辛辣、油腻食物摄入。",
            prescription: {
                name: "藿香正气散",
                herbs: [
                    { name: "藿香", amount: "10g", image: "https://i.postimg.cc/MTTk9Yhv/huoxiang.png" },
                    { name: "白芷", amount: "6g", image: "https://i.postimg.cc/XvxSKP1R/baizhi.png" },
                    { name: "法半夏", amount: "6g", image: "https://i.postimg.cc/dV2K332t/fabanxia.png" },
                    { name: "陈皮", amount: "6g", image: "https://i.postimg.cc/PqdnwHyb/chenpi.png" },
                    { name: "茯苓", amount: "10g", image: "https://i.postimg.cc/T3M6TgW4/fuling.png" }
                ],
                instructions: [
                    "水煎服，每日1剂，分2次服用",
                    "连服5-7天为一疗程",
                    "忌辛辣、油腻、生冷食物",
                    "增加运动，保证充足睡眠"
                ]
            },
            diet: {
                recommended: ["清淡易消化食物：蔬菜、水果、粗粮", "健脾食物：山药、莲子、薏米", "清热食物：绿豆、苦瓜、西瓜"],
                avoid: ["辛辣刺激食物：辣椒、花椒、大蒜", "油腻食物：油炸、肥肉", "生冷食物：冰激凌、冷饮"]
            },
            dailyCare: [
                "保持心情舒畅，避免情绪波动",
                "适当运动，如散步、太极拳等",
                "保证充足睡眠，避免熬夜"
            ]
        },
        case2: {
            title: "肝郁气滞",
            tongueFeatures: {
                quality: "舌质颜色偏淡红",
                coating: "舌苔分布相对均匀，没有出现明显的厚腻苔",
                shape: "舌体胖大边且有齿痕，舌尖呈红并伴有少量红赤",
                pulse: "脉弦细"
            },
            conclusion: "舌质淡红属基本正常范围，但结合胖大舌形，提示‌气血生化不足‌，苔薄均匀无厚腻，说明湿浊未凝聚成痰饮，属‌轻中度湿蕴，舌尖对应心肺区域，红赤或红点为‌心火亢盛‌或‌虚火上炎‌的表现‌",
            prescription: {
                name: "柴胡疏肝散",
                herbs: [
                    { name: "柴胡", amount: "10g", image: "https://i.postimg.cc/MTTk9Yhv/huoxiang.png" },
                    { name: "枳壳", amount: "6g", image: "https://i.postimg.cc/XvxSKP1R/baizhi.png" },
                    { name: "白芍", amount: "10g", image: "https://i.postimg.cc/dV2K332t/fabanxia.png" },
                    { name: "陈皮", amount: "6g", image: "https://i.postimg.cc/PqdnwHyb/chenpi.png" },
                    { name: "甘草", amount: "6g", image: "https://i.postimg.cc/T3M6TgW4/fuling.png" }
                ],
                instructions: [
                    "水煎服，每日1剂，分2次服用",
                    "连服7-10天为一疗程",
                    "注意情绪调节，保持心情舒畅"
                ]
            },
            diet: {
                recommended: ["清淡食物", "新鲜蔬果", "全谷物"],
                avoid: ["辛辣刺激", "油腻食物", "咖啡、酒精"]
            },
            dailyCare: [
                "规律作息，保证睡眠",
                "适量运动，放松身心",
                "培养兴趣爱好，转移注意力"
            ]
        },
        case3: {
            title: "气血两虚",
            tongueFeatures: {
                quality: "舌质淡白，舌后黄腻明显",
                coating: "舌苔薄白",
                shape: "舌体匀称",
                pulse: "脉细弱"
            },
            conclusion: "舌质淡白，舌后黄腻明显，舌苔薄白提示气血亏虚；脉细弱为气血不足之象。建议及时调养，以补益气血为主。",
            prescription: {
                name: "八珍汤",
                herbs: [
                    { name: "当归", amount: "10g", image: "https://i.postimg.cc/MTTk9Yhv/huoxiang.png" },
                    { name: "白芍", amount: "10g", image: "https://i.postimg.cc/XvxSKP1R/baizhi.png" },
                    { name: "川芎", amount: "6g", image: "https://i.postimg.cc/dV2K332t/fabanxia.png" },
                    { name: "熟地", amount: "15g", image: "https://i.postimg.cc/PqdnwHyb/chenpi.png" },
                    { name: "人参", amount: "10g", image: "https://i.postimg.cc/T3M6TgW4/fuling.png" }
                ],
                instructions: [
                    "水煎服，每日1剂",
                    "早晚分服，温服为佳",
                    "忌食生冷，以温补为主"
                ]
            },
            diet: {
                recommended: ["红枣小米粥", "桂圆肉", "乌鸡汤"],
                avoid: ["寒凉瓜果", "冷饮"]
            },
            dailyCare: [
                "每日晨起练习八段锦",
                "午间小憩30分钟",
                "避免过度劳累"
            ]
        }
    };

    // 修改handleImageUpload函数
    function handleImageUpload(file) {
        const formData = new FormData();
        formData.append('image', file);

        showProcessingMessage();

        const baseUrl = window.location.protocol === 'file:' 
            ? 'http://localhost/tongue/taiyusentry'
            : (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
                ? '/tongue/taiyusentry'
                : '/tongue/taiyusentry');

        fetch(`${baseUrl}/upload.php`, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            },
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => {
                    throw new Error(`HTTP error! status: ${response.status}, message: ${text}`);
                });
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                const timestamp = Date.now();
                const currentTime = new Date(timestamp);
                
                // 使用计数器来轮换诊断案例
                diagnosisCounter = (diagnosisCounter + 1) % 3;
                const caseNumber = diagnosisCounter + 1;
                const currentCase = diagnosisCases[`case${caseNumber}`];
                console.log('Selected diagnosis case:', caseNumber); // 调试日志
                
                // 使用服务器返回的imageUrl，如果没有则构建URL
                const imageUrl = data.imageUrl || `http://39.101.69.34/yolov8/uploads/${data.filename}`;
                const imageId = `T${timestamp}`;
                
                updateDiagnosticRecord({
                    date: currentTime,
                    id: imageId,
                    features: `${currentCase.tongueFeatures.quality}，${currentCase.tongueFeatures.coating}`,
                    status: getHealthStatus(currentCase.title),
                    imageUrl: imageUrl,
                    case: currentCase
                });

                fetchServerImages();
                hideProcessingMessage();
                
                showDiagnosisView(imageUrl, imageId, currentTime, currentCase);
                alert('图片上传成功！');
            } else {
                throw new Error(data.message || '上传失败');
            }
        })
        .catch(error => {
            console.error('Upload error:', error);
            hideProcessingMessage();
            alert(`上传失败：${error.message}`);
        });
    }

    // 修改showDiagnosisView函数，添加保存按钮
    function showDiagnosisView(imageUrl, id, timestamp, diagnosisCase = null) {
        // 切换到AI诊断结果界面
        navItems.forEach(nav => nav.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));

        document.querySelector('[data-section="ai-diagnosis"]').classList.add('active');
        document.getElementById('ai-diagnosis').classList.add('active');

        // 如果没有提供诊断案例，根据ID生成一个
        if (!diagnosisCase) {
            const caseNumber = (parseInt(id.replace(/\D/g, '')) % 3) + 1;
            diagnosisCase = diagnosisCases[`case${caseNumber}`];
        }

        // 更新诊断页面的图片
        const diagnosisImage = document.querySelector('.diagnosis-image img');
        if (diagnosisImage) {
            console.log('Setting diagnosis image URL:', imageUrl); // 调试日志
            diagnosisImage.src = imageUrl;
            diagnosisImage.onerror = function() {
                console.error('Failed to load diagnosis image:', imageUrl);
                this.src = 'http://39.101.69.34/tongue/taiyusentry/images/placeholder.jpg';
                this.alt = '图片加载失败';
            };
        }

        // 更新诊断信息
        const diagnosisId = document.querySelector('.diagnosis-id');
        const diagnosisDate = document.querySelector('.diagnosis-date');
        if (diagnosisId && diagnosisDate) {
            diagnosisId.textContent = `ID: ${id}`;
            diagnosisDate.textContent = `诊断时间: ${timestamp.toLocaleString('zh-CN')}`;
        }

        // 更新舌象特征
        const detailsContainer = document.querySelector('.diagnosis-details');
        if (detailsContainer) {
            detailsContainer.innerHTML = `
                <h3>详细分析</h3>
                <div class="detail-item">
                    <div class="detail-label">舌质特征:</div>
                    <div class="detail-value">${diagnosisCase.tongueFeatures.quality}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">舌苔特征:</div>
                    <div class="detail-value">${diagnosisCase.tongueFeatures.coating}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">舌形特征:</div>
                    <div class="detail-value">${diagnosisCase.tongueFeatures.shape}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">脉象特征:</div>
                    <div class="detail-value">${diagnosisCase.tongueFeatures.pulse}</div>
                </div>
            `;
        }

        // 更新诊断结论
        const conclusionContainer = document.querySelector('.diagnosis-conclusion');
        if (conclusionContainer) {
            conclusionContainer.innerHTML = `
                <h3>诊断结论</h3>
                <p>${diagnosisCase.conclusion}</p>
                <div class="action-buttons">
                    <button class="btn-save-result" onclick="saveAndShowRecord('${imageUrl}', '${id}', ${JSON.stringify(diagnosisCase).replace(/"/g, '&quot;')})">
                        保存诊断结果
                    </button>
                </div>
            `;
        }

        // 更新中药建议
        updateHerbRecommendations(diagnosisCase);
    }

    // 添加保存并显示记录的全局函数
    window.saveAndShowRecord = function(imageUrl, id, diagnosisCase) {
        const saveTime = new Date();
        
        // 更新诊断记录
        updateDiagnosticRecord({
            date: saveTime,
            id: id,
            features: `${diagnosisCase.tongueFeatures.quality}，${diagnosisCase.tongueFeatures.coating}`,
            status: getHealthStatus(diagnosisCase.title),
            imageUrl: imageUrl,
            case: diagnosisCase
        });

        // 切换到诊断记录页面
        navItems.forEach(nav => nav.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));

        document.querySelector('[data-section="diagnostic-records"]').classList.add('active');
        document.getElementById('diagnostic-records').classList.add('active');

        // 显示保存成功提示
        alert('诊断结果已保存！');
    };

    // 修改updateDiagnosticRecord函数
    function updateDiagnosticRecord(record) {
        const recordsTable = document.querySelector('#diagnostic-records table tbody');
        if (!recordsTable) {
            console.error('诊断记录表格不存在');
            return;
        }

        try {
            const newRow = document.createElement('tr');
            const recordId = `record_${Date.now()}`;
            newRow.setAttribute('data-record-id', recordId);
            
            const formattedDate = record.date.toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            const status = getHealthStatus(record.case.title);
            const statusClass = getStatusClass(status);

            newRow.innerHTML = `
                <td>${formattedDate}</td>
                <td>${record.features}</td>
                <td><span class="status ${statusClass}">${status}</span></td>
                <td>
                    <button class="btn-primary" onclick="showDiagnosisDetails('${record.id}', '${record.imageUrl}', '${record.date.toISOString()}', ${JSON.stringify(record.case).replace(/"/g, '&quot;')})">
                        查看详情
                    </button>
                    <button class="btn-delete" data-record-id="${recordId}">删除</button>
                </td>
            `;

            if (recordsTable.firstChild) {
                recordsTable.insertBefore(newRow, recordsTable.firstChild);
            } else {
                recordsTable.appendChild(newRow);
            }

            // 为新添加的删除按钮绑定事件
            const deleteButton = newRow.querySelector('.btn-delete');
            deleteButton.addEventListener('click', function() {
                showPasswordDialog(recordId);
            });

            console.log('诊断记录已更新:', record);
        } catch (error) {
            console.error('更新诊断记录时发生错误:', error);
        }
    }

    // 显示密码验证对话框
    function showPasswordDialog(recordId) {
        // 移除可能存在的旧对话框
        const existingDialog = document.querySelector('.password-dialog');
        if (existingDialog) {
            existingDialog.remove();
        }

        const dialog = document.createElement('div');
        dialog.className = 'password-dialog';
        dialog.innerHTML = `
            <div class="password-dialog-content">
                <div class="dialog-header">
                    <h3>请输入管理员密码</h3>
                    <button class="close-button" onclick="closePasswordDialog()">&times;</button>
                </div>
                <div class="dialog-body">
                    <input type="password" id="admin-password" placeholder="请输入密码" />
                </div>
                <div class="dialog-footer">
                    <button class="btn-confirm" onclick="verifyPassword('${recordId}')">确认</button>
                    <button class="btn-cancel" onclick="closePasswordDialog()">取消</button>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);

        // 自动聚焦到密码输入框
        const passwordInput = dialog.querySelector('#admin-password');
        passwordInput.focus();

        // 添加回车键监听
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                verifyPassword(recordId);
            }
        });

        // 点击背景关闭对话框
        dialog.addEventListener('click', function(e) {
            if (e.target === dialog) {
                closePasswordDialog();
            }
        });
    }

    // 验证密码
    window.verifyPassword = function(recordId) {
        const passwordInput = document.getElementById('admin-password');
        if (passwordInput.value === '112233') {
            const recordRow = document.querySelector(`tr[data-record-id="${recordId}"]`);
            if (recordRow) {
                recordRow.remove();
                alert('记录已成功删除！');
            }
            closePasswordDialog();
        } else {
            alert('密码错误！');
            passwordInput.value = '';
            passwordInput.focus();
        }
    };

    // 关闭密码对话框
    window.closePasswordDialog = function() {
        const dialog = document.querySelector('.password-dialog');
        if (dialog) {
            dialog.remove();
        }
    };

    // 添加新的样式
    const dialogStyle = document.createElement('style');
    dialogStyle.textContent = `
        .password-dialog {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }

        .password-dialog-content {
            background-color: white;
            border-radius: 8px;
            width: 400px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
            animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
            from {
                transform: translateY(-20px);
                opacity: 0;
            }
            to {
                transform: translateY(0);
                opacity: 1;
            }
        }

        .dialog-header {
            padding: 16px 20px;
            border-bottom: 1px solid #eee;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .dialog-header h3 {
            margin: 0;
            color: #333;
            font-size: 18px;
        }

        .close-button {
            background: none;
            border: none;
            font-size: 24px;
            color: #666;
            cursor: pointer;
            padding: 0;
            line-height: 1;
        }

        .close-button:hover {
            color: #333;
        }

        .dialog-body {
            padding: 20px;
        }

        .dialog-body input {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 16px;
            box-sizing: border-box;
        }

        .dialog-body input:focus {
            border-color: #4CAF50;
            outline: none;
            box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
        }

        .dialog-footer {
            padding: 16px 20px;
            border-top: 1px solid #eee;
            display: flex;
            justify-content: flex-end;
            gap: 12px;
        }

        .btn-confirm {
            background-color: #dc3545;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        }

        .btn-confirm:hover {
            background-color: #c82333;
        }

        .btn-cancel {
            background-color: #6c757d;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
        }

        .btn-cancel:hover {
            background-color: #5a6268;
        }

        .btn-delete {
            background-color: #dc3545;
            color: white;
            padding: 5px 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 5px;
            transition: background-color 0.3s;
        }

        .btn-delete:hover {
            background-color: #c82333;
        }
    `;
    document.head.appendChild(dialogStyle);

    // 添加获取健康状态的函数
    function getHealthStatus(diagnosis) {
        const statusMap = {
            "脾胃湿热": "需要调理",
            "肝郁气滞": "需要调理",
            "气血两虚": "需要调理"
        };
        return statusMap[diagnosis] || "需要进一步诊断";
    }

    // 添加获取状态样式类的函数
    function getStatusClass(status) {
        const classMap = {
            "需要调理": "warning",
            "需要进一步诊断": "danger"
        };
        return classMap[status] || "normal";
    }

    // 修改全局函数用于查看详情
    window.showDiagnosisDetails = function(id, imageUrl, timestamp, diagnosisCase) {
        showDiagnosisView(imageUrl, id, new Date(timestamp), diagnosisCase);
    };

    // 初始加载时获取服务器图片
    fetchServerImages();

    // 显示处理中消息
    function showProcessingMessage() {
        const processingDiv = document.createElement('div');
        processingDiv.id = 'processing-message';
        processingDiv.innerHTML = `
            <div class="processing-content">
                <div class="spinner"></div>
                <p>正在处理图片，请稍候...</p>
            </div>
        `;
        document.body.appendChild(processingDiv);
    }

    // 隐藏处理中消息
    function hideProcessingMessage() {
        const processingDiv = document.getElementById('processing-message');
        if (processingDiv) {
            processingDiv.remove();
        }
    }

    // 修改图片点击放大功能，添加错误处理
    document.querySelectorAll('.image-thumb img').forEach(img => {
        img.addEventListener('click', function() {
            // 创建放大图层
            const fullscreenView = document.createElement('div');
            fullscreenView.className = 'fullscreen-view';
            fullscreenView.innerHTML = `
                <div class="fullscreen-overlay">
                    <span class="close-btn">&times;</span>
                    <img src="${this.src}" alt="舌象图片" onerror="this.src='/api/placeholder/800/600'; this.alt='图片加载失败';">
                </div>
            `;
            document.body.appendChild(fullscreenView);

            // 添加CSS
            const style = document.createElement('style');
            style.textContent = `
                .fullscreen-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0, 0, 0, 0.9);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 9999;
                }
                .fullscreen-overlay img {
                    max-width: 90%;
                    max-height: 90%;
                    object-fit: contain;
                }
                .close-btn {
                    position: absolute;
                    top: 20px;
                    right: 30px;
                    font-size: 40px;
                    color: white;
                    cursor: pointer;
                }
            `;
            document.head.appendChild(style);

            // 关闭按钮事件
            fullscreenView.querySelector('.close-btn').addEventListener('click', function() {
                fullscreenView.remove();
            });

            // 点击背景关闭
            fullscreenView.addEventListener('click', function(e) {
                if (e.target === fullscreenView.querySelector('.fullscreen-overlay')) {
                    fullscreenView.remove();
                }
            });
        });
    });

    // 轮播图功能
    const carousel = {
        currentSlide: 0,
        slides: document.querySelectorAll('.carousel-slide'),
        dots: document.querySelectorAll('.dot'),
        prevButton: document.querySelector('.carousel-button.prev'),
        nextButton: document.querySelector('.carousel-button.next'),
        autoPlayInterval: null,

        init() {
            if (this.slides.length === 0) return; // 如果没有找到轮播图，直接返回
            
            // 添加轮播图CSS样式
            const carouselStyle = document.createElement('style');
            carouselStyle.textContent = `
                .carousel-slides {
                    display: flex;
                    transition: transform 0.5s ease;
                }
                .carousel-slide {
                    min-width: 100%;
                    display: none;
                }
                .carousel-slide.active {
                    display: block;
                }
                .carousel-slide img {
                    width: 100%;
                    height: auto;
                    display: block;
                }
            `;
            document.head.appendChild(carouselStyle);
            
            // 预加载图片
            this.preloadImages();
            
            // 显示第一张图片
            this.showSlide(0);
            
            // 添加按钮事件监听
            if (this.prevButton && this.nextButton) {
                this.prevButton.addEventListener('click', () => this.prevSlide());
                this.nextButton.addEventListener('click', () => this.nextSlide());
            }
            
            // 添加点击圆点切换事件
            this.dots.forEach((dot, index) => {
                dot.addEventListener('click', () => this.showSlide(index));
            });

            // 自动播放
            this.startAutoPlay();

            // 鼠标悬停时暂停自动播放
            const wrapper = document.querySelector('.carousel-wrapper');
            if (wrapper) {
                wrapper.addEventListener('mouseenter', () => this.stopAutoPlay());
                wrapper.addEventListener('mouseleave', () => this.startAutoPlay());
            }
        },

        preloadImages() {
            // 预加载轮播图的所有图片
            this.slides.forEach(slide => {
                const img = slide.querySelector('img');
                if (img) {
                    const newImg = new Image();
                    newImg.src = img.src;
                    newImg.onerror = function() {
                        img.onerror(); // 触发已设置的错误处理
                    };
                }
            });
        },

        showSlide(index) {
            if (!this.slides.length) return;
            
            // 移除当前活动的slide和dot
            this.slides[this.currentSlide].classList.remove('active');
            if (this.dots[this.currentSlide]) {
                this.dots[this.currentSlide].classList.remove('active');
            }
            
            // 更新当前slide索引
            this.currentSlide = index;
            
            // 处理索引超出范围的情况
            if (this.currentSlide >= this.slides.length) {
                this.currentSlide = 0;
            } else if (this.currentSlide < 0) {
                this.currentSlide = this.slides.length - 1;
            }
            
            // 添加新的活动slide和dot
            this.slides[this.currentSlide].classList.add('active');
            if (this.dots[this.currentSlide]) {
                this.dots[this.currentSlide].classList.add('active');
            }
        },

        nextSlide() {
            this.showSlide(this.currentSlide + 1);
        },

        prevSlide() {
            this.showSlide(this.currentSlide - 1);
        },

        startAutoPlay() {
            this.stopAutoPlay(); // 先清除之前的定时器
            this.autoPlayInterval = setInterval(() => this.nextSlide(), 5000); // 每5秒切换一次
        },

        stopAutoPlay() {
            if (this.autoPlayInterval) {
                clearInterval(this.autoPlayInterval);
                this.autoPlayInterval = null;
            }
        }
    };

    // 初始化轮播图
    carousel.init();

    // 添加CSS样式
    const style = document.createElement('style');
    style.textContent = `
        .action-buttons {
            margin-top: 20px;
            text-align: center;
        }
        .btn-save-result {
            background-color: var(--primary);
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.3s;
        }
        .btn-save-result:hover {
            background-color: var(--primary-dark);
        }
    `;
    document.head.appendChild(style);

    // 添加管理员验证按钮到诊断记录页面
    const recordsSection = document.getElementById('diagnostic-records');
    if (recordsSection) {
        const adminButton = document.createElement('button');
        adminButton.className = 'btn-admin';
        adminButton.textContent = '管理员登录';
        adminButton.onclick = showAdminLogin;
        recordsSection.querySelector('.section-header').appendChild(adminButton);
    }

    // 添加管理员登录弹窗函数
    function showAdminLogin() {
        const modal = document.createElement('div');
        modal.className = 'admin-modal';
        modal.innerHTML = `
            <div class="admin-modal-content">
                <h3>管理员登录</h3>
                <div class="input-group">
                    <label for="admin-password">请输入管理员密码：</label>
                    <input type="password" id="admin-password" />
                </div>
                <div class="button-group">
                    <button onclick="verifyAdminPassword()">确认</button>
                    <button onclick="closeAdminModal()">取消</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // 添加关闭弹窗函数
    window.closeAdminModal = function() {
        const modal = document.querySelector('.admin-modal');
        if (modal) {
            modal.remove();
        }
    };

    // 添加验证密码函数
    window.verifyAdminPassword = function() {
        const passwordInput = document.getElementById('admin-password');
        if (passwordInput.value === '112233') {
            isAdmin = true;
            // 显示所有管理按钮
            document.querySelectorAll('.admin-only').forEach(btn => {
                btn.style.display = 'inline-block';
            });
            alert('管理员登录成功！');
            closeAdminModal();
        } else {
            alert('密码错误！');
            passwordInput.value = '';
        }
    };

    // 添加管理记录函数
    window.manageRecord = function(recordId) {
        if (!isAdmin) return;

        const modal = document.createElement('div');
        modal.className = 'admin-modal';
        modal.innerHTML = `
            <div class="admin-modal-content">
                <h3>管理诊断记录</h3>
                <div class="button-group">
                    <button onclick="deleteRecord('${recordId}')">删除记录</button>
                    <button onclick="editRecord('${recordId}')">修改记录</button>
                    <button onclick="closeAdminModal()">取消</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    };

    // 添加删除记录函数
    window.deleteRecord = function(recordId) {
        if (!isAdmin) return;
        
        if (confirm('确定要删除这条记录吗？')) {
            const recordRow = document.querySelector(`tr[data-record-id="${recordId}"]`);
            if (recordRow) {
                recordRow.remove();
                alert('记录已删除！');
            }
            closeAdminModal();
        }
    };

    // 添加修改记录函数
    window.editRecord = function(recordId) {
        if (!isAdmin) return;
        // 这里可以添加修改记录的具体实现
        alert('修改功能正在开发中...');
        closeAdminModal();
    };

    // 添加CSS样式
    const adminStyle = document.createElement('style');
    adminStyle.textContent = `
        .btn-admin {
            background-color: #666;
            color: white;
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 10px;
        }

        .btn-manage {
            background-color: #666;
            color: white;
            padding: 5px 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 5px;
        }

        .admin-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }

        .admin-modal-content {
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            min-width: 300px;
        }

        .input-group {
            margin: 15px 0;
        }

        .input-group label {
            display: block;
            margin-bottom: 5px;
        }

        .input-group input {
            width: 100%;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
        }

        .button-group {
            display: flex;
            justify-content: center;
            gap: 10px;
            margin-top: 15px;
        }

        .button-group button {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        }

        .button-group button:first-child {
            background-color: var(--primary);
            color: white;
        }

        .button-group button:last-child {
            background-color: #666;
            color: white;
        }
    `;
    document.head.appendChild(adminStyle);

    // 更新CSS样式
    const deleteStyle = document.createElement('style');
    deleteStyle.textContent = `
        .btn-delete {
            background-color: #dc3545;
            color: white;
            padding: 5px 10px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 5px;
            transition: background-color 0.3s;
        }

        .btn-delete:hover {
            background-color: #c82333;
        }

        .admin-modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }

        .admin-modal-content {
            background-color: white;
            padding: 20px;
            border-radius: 8px;
            min-width: 300px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .input-group {
            margin: 15px 0;
        }

        .input-group label {
            display: block;
            margin-bottom: 5px;
            color: #333;
        }

        .input-group input {
            width: 100%;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 14px;
        }

        .button-group {
            display: flex;
            justify-content: center;
            gap: 10px;
            margin-top: 15px;
        }

        .button-group button {
            padding: 8px 16px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            transition: background-color 0.3s;
        }

        .button-group button:first-child {
            background-color: #dc3545;
            color: white;
        }

        .button-group button:first-child:hover {
            background-color: #c82333;
        }

        .button-group button:last-child {
            background-color: #6c757d;
            color: white;
        }

        .button-group button:last-child:hover {
            background-color: #5a6268;
        }
    `;
    document.head.appendChild(deleteStyle);
});