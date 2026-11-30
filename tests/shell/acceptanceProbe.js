// Evaluated inside the headless GNOME Shell by run-acceptance.sh through
// org.gnome.Shell.Eval, which runs `JSON.stringify(await eval(code))` in the scope of
// shellDBus.js (so `Main` is in scope). Defines `globalThis.furiganaProbe`; every probe
// returns a plain value that Eval serialises for the script to assert on.
/* global global, Main, imports */
(() => {
    const {Clutter, GLib, St} = imports.gi;
    const seat = Clutter.get_default_backend().get_default_seat();
    const pointer = seat.create_virtual_device(Clutter.InputDeviceType.POINTER_DEVICE);
    // Literal ranges: gdbus parses the Eval argument as GVariant text and eats backslashes.
    const KANJI = /[一-鿿]/u;

    const quickSettingsMenu = () => Main.panel.statusArea.quickSettings.menu;

    function descendants(root, predicate) {
        const found = [];
        const pending = [root];
        for (let actor = pending.pop(); actor; actor = pending.pop()) {
            if (predicate(actor))
                found.push(actor);
            pending.push(...actor.get_children());
        }
        return found;
    }

    const rubyActors = () => descendants(Main.layoutManager.uiGroup,
        actor => actor instanceof St.Label && actor.has_style_class_name('furigana-ruby'));
    const tooltip = () => descendants(Main.layoutManager.uiGroup,
        actor => actor instanceof St.BoxLayout && actor.has_style_class_name('furigana-tooltip'))[0] ?? null;
    const kanjiLabels = () => descendants(quickSettingsMenu().box,
        actor => actor instanceof St.Label && actor.mapped && KANJI.test(actor.text));

    function movePointer(x, y) {
        // Warp first so the virtual motion starts on the requested monitor, including
        // when GNOME 50 has a pointer barrier at the edge of a headless monitor.
        seat.warp_pointer(Math.round(x), Math.round(y));
        pointer.notify_absolute_motion(GLib.get_monotonic_time(), x, y);
    }

    /** Center of the first kanji character of the label whose text includes `needle`. */
    function kanjiPoint(needle) {
        const label = kanjiLabels().find(candidate => candidate.text.includes(needle));
        if (!label)
            return null;
        const index = [...label.text].findIndex(character => KANJI.test(character));
        const text = label.clutter_text;
        const [, x1, y1, lineHeight] = text.position_to_coords(index);
        const [, x2] = text.position_to_coords(index + 1);
        const [stageX, stageY] = text.get_transformed_position();
        return {label: label.text, x: stageX + (x1 + x2) / 2, y: stageY + y1 + lineHeight / 2};
    }

    const isOwnActor = actor => (actor.name ?? '').startsWith('furigana-') ||
        (actor.get_parent() && (actor.get_parent().name ?? '').startsWith('furigana-'));

    /** Visible labels with kanji that show no reading: neither inline `(かな)` nor ruby above. */
    function labelsWithoutReading() {
        const rubies = rubyActors().filter(actor => actor.mapped).map(actor => {
            const [x, y] = actor.get_transformed_position();
            const [width, height] = actor.get_transformed_size();
            return {cx: x + width / 2, bottom: y + height};
        });
        const labels = descendants(Main.layoutManager.uiGroup, actor => actor instanceof St.Label && actor.mapped &&
            !isOwnActor(actor) && KANJI.test(actor.text) && actor.get_paint_opacity() > 0);
        return labels.filter(label => {
            if (/[(][ぁ-ゟー]+[)]/u.test(label.text))
                return false;
            const [x, y] = label.get_transformed_position();
            const [width] = label.get_transformed_size();
            return !rubies.some(r => r.cx >= x && r.cx <= x + width && r.bottom >= y - 4 && r.bottom <= y + 12);
        }).map(label => label.text);
    }

    globalThis.furiganaProbe = {
        withoutReading: () => labelsWithoutReading(),
        showOverview: () => { Main.overview.show(); return 'overview'; },
        hideOverview: () => { Main.overview.hide(); return 'hidden'; },
        openQuickSettings: () => { quickSettingsMenu().open(false); return 'opened'; },
        closeQuickSettings: () => { quickSettingsMenu().close(false); return 'closed'; },
        state: () => ({
            menuOpen: quickSettingsMenu().isOpen,
            labels: kanjiLabels().map(label => label.text),
            panelLabels: descendants(Main.panel, actor => actor instanceof St.Label && actor.mapped &&
                KANJI.test(actor.text)).map(label => label.text),
            ruby: rubyActors().filter(actor => actor.mapped && actor.get_paint_opacity() > 0).map(actor => actor.text),
            rubyTotal: rubyActors().length,
            tooltipVisible: tooltip()?.visible === true && tooltip().opacity > 0,
            tooltipText: tooltip() ? tooltip().get_children().map(label => label.text) : [],
        }),
        addHoverSample: () => {
            const sample = new St.Label({text: '設定', style_class: 'popup-menu-item'});
            quickSettingsMenu().box.add_child(sample);
            return 'added';
        },
        hover: needle => {
            const point = kanjiPoint(needle);
            if (point)
                movePointer(point.x, point.y);
            return point;
        },
        nudge: (dx, dy) => {
            const [x, y] = global.get_pointer();
            movePointer(x + dx, y + dy);
            return {x: x + dx, y: y + dy};
        },
        leave: () => { movePointer(5, global.stage.height - 5); return 'left'; },
    };
    return 'probe-installed';
})();
