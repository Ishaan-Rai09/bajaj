(function () {
    'use strict';

    const dataInput = document.getElementById('dataInput');
    const requestPreview = document.getElementById('requestPreview');
    const responsePreview = document.getElementById('responsePreview');
    const sendBtn = document.getElementById('sendBtn');
    const sendLoader = document.getElementById('sendLoader');
    const responseStatus = document.getElementById('responseStatus');
    const responseMeta = document.getElementById('responseMeta');
    const responseTime = document.getElementById('responseTime');
    const responseSize = document.getElementById('responseSize');
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    const copyReqBtn = document.getElementById('copyReqBtn');
    const copyResBtn = document.getElementById('copyResBtn');
    const hierarchiesContainer = document.getElementById('hierarchiesContainer');
    const summaryCards = document.getElementById('summaryCards');

    document.getElementById('loadExample1').addEventListener('click', () => {
        dataInput.value = 'A->B, A->C, B->D, C->E, E->F, X->Y, Y->Z, Z->X, P->Q, Q->R, G->H, G->H, G->I, hello, 1->2, A->';
        updatePreview();
    });

    document.getElementById('loadExample2').addEventListener('click', () => {
        dataInput.value = 'M->N, N->O, O->P, P->M, Q->R, R->S, T->U';
        updatePreview();
    });

    document.getElementById('loadExample3').addEventListener('click', () => {
        dataInput.value = 'A->B, C->D, E->F, A->C, B->E';
        updatePreview();
    });

    document.getElementById('clearInput').addEventListener('click', () => {
        dataInput.value = '';
        updatePreview();
    });

    function createParticles() {
        const container = document.getElementById('particles');
        const colors = ['rgba(129,140,248,0.15)', 'rgba(192,132,252,0.12)', 'rgba(244,114,182,0.1)'];
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 4 + 1;
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = Math.random() * 100 + '%';
            p.style.background = colors[Math.floor(Math.random() * colors.length)];
            p.style.animationDuration = (Math.random() * 15 + 10) + 's';
            p.style.animationDelay = (Math.random() * 10) + 's';
            container.appendChild(p);
        }
    }

    async function checkHealth() {
        try {
            const res = await fetch('/health');
            if (res.ok) {
                statusDot.className = 'status-dot online';
                statusText.textContent = 'API Online';
            } else {
                throw new Error();
            }
        } catch {
            statusDot.className = 'status-dot offline';
            statusText.textContent = 'API Offline';
        }
    }

    function parseEntries(text) {
        const entries = [];
        const parts = text.split(/[,\n]+/).map(s => s.trim()).filter(s => s.length > 0);
        for (const part of parts) {
            if (part.includes('->')) {
                const segments = part.split(/(?<=->)|(?=->)/);
                let current = '';
                for (const seg of segments) {
                    current += seg;
                    if (current.includes('->') && !current.endsWith('->')) {
                        entries.push(current.trim());
                        current = '';
                    }
                }
                if (current.trim()) entries.push(current.trim());
            } else {
                entries.push(part);
            }
        }
        return entries;
    }

    function getRequestBody() {
        const raw = dataInput.value;
        const entries = parseEntries(raw);
        return { data: entries };
    }

    function updatePreview() {
        const body = getRequestBody();
        requestPreview.textContent = JSON.stringify(body, null, 2);
    }

    function renderTree(tree, depth, isRoot) {
        const keys = Object.keys(tree);
        if (keys.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'tree-empty';
            empty.textContent = '(leaf)';
            return empty;
        }

        const container = document.createElement('div');
        container.className = 'tree-children';

        for (const key of keys) {
            const node = document.createElement('div');
            node.className = 'tree-node';

            const content = document.createElement('div');
            content.className = 'tree-node-content';

            const label = document.createElement('span');
            label.className = 'tree-node-label';
            if (isRoot) label.classList.add('root-node');
            label.textContent = key;

            content.appendChild(label);
            node.appendChild(content);

            const childTree = renderTree(tree[key], depth + 1, false);
            if (childTree) node.appendChild(childTree);

            container.appendChild(node);
        }

        return container;
    }

    function renderHierarchies(response) {
        hierarchiesContainer.innerHTML = '';

        if (response.invalid_entries && response.invalid_entries.length > 0) {
            const section = document.createElement('div');
            section.className = 'response-section';
            const title = document.createElement('div');
            title.className = 'response-section-title';
            title.textContent = 'Invalid Entries';
            section.appendChild(title);
            const tags = document.createElement('div');
            tags.className = 'response-tags';
            for (const entry of response.invalid_entries) {
                const tag = document.createElement('span');
                tag.className = 'response-tag';
                tag.textContent = String(entry);
                tags.appendChild(tag);
            }
            section.appendChild(tags);
            hierarchiesContainer.appendChild(section);
        }

        if (response.duplicate_edges && response.duplicate_edges.length > 0) {
            const section = document.createElement('div');
            section.className = 'response-section';
            const title = document.createElement('div');
            title.className = 'response-section-title';
            title.textContent = 'Duplicate Edges';
            section.appendChild(title);
            const tags = document.createElement('div');
            tags.className = 'response-tags';
            for (const entry of response.duplicate_edges) {
                const tag = document.createElement('span');
                tag.className = 'response-tag warning';
                tag.textContent = entry;
                tags.appendChild(tag);
            }
            section.appendChild(tags);
            hierarchiesContainer.appendChild(section);
        }

        if (response.hierarchies && response.hierarchies.length > 0) {
            const section = document.createElement('div');
            section.className = 'response-section';
            const title = document.createElement('div');
            title.className = 'response-section-title';
            title.textContent = 'Hierarchies';
            section.appendChild(title);
            hierarchiesContainer.appendChild(section);

            for (let i = 0; i < response.hierarchies.length; i++) {
                const h = response.hierarchies[i];
                const card = document.createElement('div');
                card.className = 'hierarchy-card';
                card.style.animationDelay = (i * 0.1) + 's';

                const header = document.createElement('div');
                header.className = 'hierarchy-card-header';

                const badge = document.createElement('span');
                badge.className = 'hierarchy-root-badge';
                badge.textContent = h.root;

                const label = document.createElement('span');
                label.className = 'hierarchy-root-label';
                label.innerHTML = 'Root: <span class="root-name">' + h.root + '</span>';

                const tags = document.createElement('div');
                tags.className = 'hierarchy-tags';

                if (h.has_cycle) {
                    const tag = document.createElement('span');
                    tag.className = 'hierarchy-tag cycle';
                    tag.textContent = 'CYCLE';
                    tags.appendChild(tag);
                } else if (h.depth !== undefined) {
                    const tag = document.createElement('span');
                    tag.className = 'hierarchy-tag depth';
                    tag.textContent = 'Depth: ' + h.depth;
                    tags.appendChild(tag);
                }

                header.appendChild(badge);
                header.appendChild(label);
                header.appendChild(tags);
                card.appendChild(header);

                const treeContainer = document.createElement('div');
                treeContainer.className = 'hierarchy-tree';

                if (h.has_cycle) {
                    const empty = document.createElement('div');
                    empty.className = 'tree-empty';
                    empty.textContent = '{} — cycle detected';
                    treeContainer.appendChild(empty);
                } else if (h.tree && Object.keys(h.tree).length > 0) {
                    const treeEl = renderTree(h.tree, 1, true);
                    if (treeEl) treeContainer.appendChild(treeEl);
                } else {
                    const empty = document.createElement('div');
                    empty.className = 'tree-empty';
                    empty.textContent = '{}';
                    treeContainer.appendChild(empty);
                }

                card.appendChild(treeContainer);
                hierarchiesContainer.appendChild(card);
            }
        }
    }

    function renderSummary(response) {
        if (!response.summary) {
            summaryCards.innerHTML = '<div class="summary-placeholder">No summary available</div>';
            return;
        }

        summaryCards.innerHTML = '';

        const s = response.summary;

        const cards = [
            { label: 'Total Trees', value: s.total_trees },
            { label: 'Total Cycles', value: s.total_cycles },
            { label: 'Largest Tree Root', value: s.largest_tree_root || '—' }
        ];

        for (const c of cards) {
            const card = document.createElement('div');
            card.className = 'summary-card';

            const label = document.createElement('div');
            label.className = 'summary-card-label';
            label.textContent = c.label;

            const value = document.createElement('div');
            value.className = 'summary-card-value' + (c.label === 'Largest Tree Root' ? ' highlight' : '');
            value.textContent = c.value;

            card.appendChild(label);
            card.appendChild(value);
            summaryCards.appendChild(card);
        }
    }

    async function sendRequest() {
        const body = getRequestBody();
        sendBtn.disabled = true;
        sendLoader.classList.remove('hidden');
        responsePreview.textContent = '// Loading...';
        responsePreview.className = 'code-content response-content';
        responseStatus.textContent = 'Loading...';
        responseStatus.className = 'panel-badge';
        hierarchiesContainer.innerHTML = '';
        responseMeta.classList.add('hidden');
        summaryCards.innerHTML = '<div class="summary-placeholder">Analyzing...</div>';

        const start = performance.now();

        try {
            const res = await fetch('/bfhl', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const elapsed = Math.round(performance.now() - start);
            const data = await res.json();
            const jsonStr = JSON.stringify(data, null, 2);

            responsePreview.textContent = jsonStr;
            responseTime.textContent = elapsed + 'ms';
            responseSize.textContent = new Blob([jsonStr]).size + ' B';
            responseMeta.classList.remove('hidden');

            if (res.ok) {
                responsePreview.className = 'code-content response-content success';
                responseStatus.textContent = '200 OK';
                responseStatus.className = 'panel-badge success';
                renderHierarchies(data);
                renderSummary(data);
            } else {
                responsePreview.className = 'code-content response-content error';
                responseStatus.textContent = res.status + ' Error';
                responseStatus.className = 'panel-badge error';
                summaryCards.innerHTML = '<div class="summary-placeholder">Error processing request</div>';
            }
        } catch (err) {
            responsePreview.textContent = JSON.stringify({ is_success: false, error: err.message }, null, 2);
            responsePreview.className = 'code-content response-content error';
            responseStatus.textContent = 'Network Error';
            responseStatus.className = 'panel-badge error';
            summaryCards.innerHTML = '<div class="summary-placeholder">Network error — check connection</div>';
        } finally {
            sendBtn.disabled = false;
            sendLoader.classList.add('hidden');
        }
    }

    function copyToClipboard(text, btn) {
        navigator.clipboard.writeText(text).then(() => {
            const orig = btn.innerHTML;
            btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
            setTimeout(() => { btn.innerHTML = orig; }, 1500);
        });
    }

    dataInput.addEventListener('input', updatePreview);

    sendBtn.addEventListener('click', sendRequest);

    dataInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.ctrlKey) sendRequest();
    });

    copyReqBtn.addEventListener('click', () => copyToClipboard(requestPreview.textContent, copyReqBtn));
    copyResBtn.addEventListener('click', () => copyToClipboard(responsePreview.textContent, copyResBtn));

    createParticles();
    checkHealth();
    setInterval(checkHealth, 30000);
    updatePreview();
})();
