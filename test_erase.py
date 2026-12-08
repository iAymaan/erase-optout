import unittest
from contextlib import closing
from datetime import date, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.error import HTTPError, URLError
from unittest.mock import MagicMock
import erase


class EraseTest(unittest.TestCase):
    def test_probe_classifies_status_without_redirect(self):
        opener=MagicMock()
        class Reply:
            status=200
            def __enter__(self): return self
            def __exit__(self,*args): return False
        opener.open.return_value=Reply()
        url="https://example.org/privacy"
        self.assertEqual(erase.probe_link(url,opener=opener),("reachable",200))
        self.assertEqual(opener.open.call_args.args[0].method,"HEAD")
        for code,target in ((302,"redirect-review"),(403,"manual-review"),(404,"missing"),(429,"manual-review")):
            opener.open.side_effect=HTTPError(url,code,"test",{},None)
            self.assertEqual(erase.probe_link(url,opener=opener),(target,code))
        opener.open.side_effect=URLError("test")
        self.assertEqual(erase.probe_link(url,opener=opener),("unreachable",None))
        self.assertIsNone(erase.NoRedirect().redirect_request(None,None,302,None,None,None))

    def test_followup_is_local_and_does_not_replace_a_date(self):
        today=date.today()
        with TemporaryDirectory() as t,closing(erase.connect(Path(t)/"test.sqlite3")) as db:
            erase.plan(db,"epsilon","deletion")
            erase.update(db,1,"submitted-by-user",None,False)
            due=today+timedelta(days=90)
            self.assertEqual(erase.list_rows(db)[0]["followup"],due.isoformat())
            self.assertEqual(erase.due_rows(db,due-timedelta(days=1)),[])
            self.assertEqual(len(erase.due_rows(db,due)),1)
            earlier=(today+timedelta(days=2)).isoformat()
            erase.update(db,1,"submitted-by-user",earlier,False)
            erase.update(db,1,"submitted-by-user",None,False)
            self.assertEqual(erase.list_rows(db)[0]["followup"],earlier)
            erase.update(db,1,"submitted-by-user",None,True)
            self.assertEqual(erase.due_rows(db,due),[])
