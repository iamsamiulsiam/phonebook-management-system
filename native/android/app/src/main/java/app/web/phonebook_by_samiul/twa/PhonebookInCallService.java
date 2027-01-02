package app.web.phonebook_by_samiul.twa;

import android.content.Intent;
import android.telecom.Call;
import android.telecom.CallAudioState;
import android.telecom.InCallService;

public class PhonebookInCallService extends InCallService {
    public static Call currentCall;
    public static PhonebookInCallService instance;

    @Override
    public void onCreate() {
        super.onCreate();
        instance = this;
    }

    @Override
    public void onCallAdded(Call call) {
        super.onCallAdded(call);
        instance = this;
        currentCall = call;
        // Launches for BOTH incoming (ringing) and outgoing (dialing/connecting).
        try {
            Intent intent = new Intent(this, InCallActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                    | Intent.FLAG_ACTIVITY_SINGLE_TOP
                    | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            startActivity(intent);
        } catch (Exception ignored) {}
    }

    @Override
    public void onCallRemoved(Call call) {
        super.onCallRemoved(call);
        if (currentCall == call) currentCall = null;
        try {
            if (InCallActivity.instance != null) InCallActivity.instance.onCallRemovedUi();
        } catch (Exception ignored) {}
    }

    @Override
    public void onCallAudioStateChanged(CallAudioState audioState) {
        super.onCallAudioStateChanged(audioState);
        try {
            if (InCallActivity.instance != null) InCallActivity.instance.refreshAudioUi();
        } catch (Exception ignored) {}
    }

    @Override
    public void onDestroy() {
        if (instance == this) instance = null;
        super.onDestroy();
    }
}
