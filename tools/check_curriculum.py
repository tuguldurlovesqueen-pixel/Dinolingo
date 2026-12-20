"""Check the embedded catalog and exercise keys without running HTML."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = (root / 'index.html').read_text(encoding='utf-8')
assert not re.search(r'\bS\d+-Q\d+|window\.__DL\d+|integration_prompt|lecture_metadata', source)
[blob] = re.findall(r'<script>window\.__DL=(.*?);</script>', source)
data = json.loads(blob)
assert data['section'] == 1 and data['title'] == 'Бүлэг 1'
assert data['glossary'] == [] and data['question_count'] == 9
[unit] = data['units']
assert unit['unit'] == 1 and unit['title'] == 'Хэсэг 1'
[lesson] = unit['lessons']
assert lesson['lesson'] == 1 and lesson['title'] == 'Туршилт'
assert not lesson.get('review') and not lesson.get('lesson_intro')
qs = lesson['questions']
assert [q['type'] for q in qs] == (
    'single_choice scenario_choice short_answer true_false matching '
    'multiple_choice ordering classification fill_blank').split()
seen = {lesson['id']}
for n, q in enumerate(qs, 1):
    assert q['number'] == n and q['id'] == f'test-{n}'
    assert q['question'].startswith(f'Асуулт {n}')
    assert q['explanation'] == 'Энэ бол хариултын тайлбар.'
    assert q['glossary_ids'] == []
    assert not {'learning_hint', 'visual', 'integration_prompt', 'source'} & q.keys()
    def labels(field):
        items = q[field]
        mapping = {x['id']: x['text'] for x in items}
        assert len(mapping) == len(items) and not seen.intersection(mapping)
        assert all(mapping) and all(mapping.values())
        seen.update(mapping)
        return mapping

    assert q['id'] not in seen
    seen.add(q['id'])
    if n == 3:
        assert q['accepted_answers'] == ['Зөв хариулт'] and q['input_mode'] == 'text'
    elif n == 5:
        left, right = labels('left_items'), labels('right_items')
        assert [(left[x['left_id']], right[x['right_id']]) for x in q['correct_pairs']] == [(v,v) for v in 'ABCD']
    elif n == 7:
        items = labels('items')
        assert ''.join(items[x] for x in q['correct_order']) == '1234'
    elif n == 8:
        items, cats = labels('items'), labels('categories')
        assert [(items[x['item_id']], cats[x['category_id']]) for x in q['correct_categories']] == [(v,v[0]) for v in ['A1','A2','B1','B2']]
    else:
        opts = labels('options')
        expected = {2:['A','Зөв хариулт','C','D'],4:['Үнэн','Худал'],
                    6:['Зөв хариулт 1','B','Зөв хариулт 2','D']}
        assert list(opts.values()) == expected.get(n,['A','B','Зөв хариулт','D'])
        assert q['correct_option_ids'] == [k for k,v in opts.items() if v.startswith(('Зөв','Үнэн'))]
assert qs[1]['context'] == 'Нөхцөл байдлын жишээ.'
print(f'OK 1 section, 1 unit, 1 lesson, 9 types, 9 keys, {len(seen)} unique IDs, empty glossary')
