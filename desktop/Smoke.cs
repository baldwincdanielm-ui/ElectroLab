using System;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
using ElectroLab;

// Exercise the shipping EXE and its embedded browser in a fresh, temporary profile.
// Only the interactive filename chooser is stubbed out.
sealed class Smoke : LabWindow {
    string folder = AppDomain.CurrentDomain.BaseDirectory;
    protected override string ChoosePath(string name, string ext) {
        Console.WriteLine("Save " + name);
        return Path.Combine(folder, "result" + ext);
    }
    async Task<string> JS(string code) {
        return await Browser.ExecuteScriptAsync(code);
    }
    // Exercise a real click, since browsers throttle scripts that start multiple downloads.
    async Task PressButton(string id) {
        string point = await JS("(function(){var b=$('" + id + "'); b.scrollIntoView({block:'center'});" +
            "var r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
        foreach (var kind in new[] { "mousePressed", "mouseReleased" })
            await Browser.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent",
                "{\"type\":\"" + kind + "\",\"button\":\"left\",\"clickCount\":1," + point.Substring(1));
    }
    async Task Until(string script) {
        for (int i = 0; i < 120; i++) {
            if (await JS(script) == "true") return;
            await Task.Delay(80);
        }
        throw new Exception("Check failed: " + script + " " + await JS("document.body.innerText.slice(0,300)"));
    }
    async Task FileCheck(string ext, string expected) {
        var target = Path.Combine(folder, "result" + ext);
        for (int i = 0; i < 120; i++) {
            if (File.Exists(target) && File.ReadAllText(target).Contains(expected)) return;
            await Task.Delay(80);
        }
        throw new Exception("Missing export " + ext);
    }
    async Task Check() {
        await StartAsync(Path.Combine(folder, "profile"));
        await Until("!!document.querySelector('#meter') && document.querySelector('#meter').innerText.includes('4.234')");
        await Until("$('ribbon').clientWidth > 0 && $('draftGrid').getBoundingClientRect().width > 0");
        await PressButton("quickSave");
        await FileCheck(".json", "\"lp\"");
        await JS("$('rect').click(); $('rcShare').click()");
        await Until("$('rcUrl').value.startsWith('#lab=rect') && $('rcMetrics').innerText.includes('281.9')");
        await PressButton("rcCsv");
        await FileCheck(".csv", "time_s,vin_V,vout_V");
        await JS("$('rcReport').click()");
        await Until("!$('htmlDownload').disabled");
        await PressButton("htmlDownload");
        await FileCheck(".html", "ElectroLab");
        await JS("$('dismissReport').click();$('close').click();$('three').click()");
        await Until("$('phMetrics').innerText.includes('4.813')");
        await JS("$('close').click();$('lang').click()");
        await Until("document.documentElement.lang === 'en' && localStorage.getItem('electrolab.v1') !== null");
        var done = new TaskCompletionSource<bool>();
        Browser.NavigationCompleted += (s,e) => done.TrySetResult(e.IsSuccess);
        Browser.Reload();
        if (await Task.WhenAny(done.Task, Task.Delay(8000)) != done.Task || !done.Task.Result)
            throw new Exception("Reload failed");
        await Until("document.documentElement.lang === 'en'");
        await JS("$('cases').click(); document.querySelector('[data-key=pwm]').click(); $('bench').click()");
        await Until("$('dmmValue').innerText.includes('2.3765')");
        await JS("$('spectrumTab').click()");
        await Until("$('specReading').innerText.includes('2.1406')");
        await PressButton("saveSpectrum");
        await FileCheck(".csv", "frequency_Hz,voltage_rms_V,phase_deg");
        await JS("$('close').click(); $('cases').click(); document.querySelector('[data-key=dimmer]').click()");
        await Until("$('meter').innerText.includes('3.5284') && !!document.querySelector('.emission')");
        await JS("$('analyze').click()");
        await Until("$('deviceReadings').innerText.includes('8.821')");
        await PressButton("exportCsv");
        await FileCheck(".csv", "E1_V,E1_A,E1_on,M1_V,M1_A,M1_on");
        await JS("$('close').click(); $('cases').click(); document.querySelector('[data-key=diode]').click()");
        await Until("$('meter').innerText.includes('4.5855')");
        await JS("$('cases').click(); document.querySelector('[data-key=emitter]').click(); $('analyze').click()");
        await Until("$('deviceReadings').innerText.includes('Active')");
        await PressButton("exportCsv");
        await FileCheck(".csv", "Q1_V,Q1_A,Q1_region");
        await JS("$('close').click(); $('cases').click(); document.querySelector('[data-key=inverting]').click()");
        await Until("$('meter').innerText.includes('9.3995')");
        await JS("$('scopeTools').click()");
        await Until("$('trace0').innerText.includes('1 kHz') && $('wattmeter').innerText.includes('PF')");
        await PressButton("savePng");
        await FileCheck(".png", "IHDR");
        await JS("$('scopeReport').click()");
        await Until("!$('htmlDownload').disabled && !!$('paper').contentDocument.querySelector('img')");
        Console.WriteLine("PASS: WinForms, WebView2, storage, board, rectifier, three-phase, PWM, meter, spectrum, transients, diodes, LED, MOSFET, BJT, op amp, JSON/CSV/report exports");
    }

    [STAThread]
    static int Main() {
        Application.EnableVisualStyles();
        int status = 1;
        using (var w = new Smoke()) {
            w.WindowState = FormWindowState.Normal;
            w.ShowInTaskbar = false;
            w.Opacity = 0;
            w.Shown += async delegate {
                try {
                    await w.Check();
                    status = 0;
                } catch (Exception e) { Console.Error.WriteLine(e); }
                finally { w.Close(); }
            };
            Application.Run(w);
        }
        return status;
    }
}
