package app.web.phonebook_by_samiul.twa;

import android.content.Intent;
import android.telecom.Call;
import android.telecom.InCallService;

public class PhonebookInCallService extends InCallService {
    public static Call currentCall;

    @Override
    public void onCallAdded(Call call) {
        super.onCallAdded(call);
        currentCall = call;
        Intent intent = new Intent(this, InCallActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
    }

    @Override
    public void onCallRemoved(Call call) {
        super.onCallRemoved(call);
        if (currentCall == call) {
            currentCall = null;
        }
        if (InCallActivity.instance != null) {
            InCallActivity.instance.finish();
        }
    }
}
